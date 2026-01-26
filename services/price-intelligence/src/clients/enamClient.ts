/**
 * eNAM API Client for government price data integration
 * Validates: Requirements 1.1, 1.2, 10.2, 10.4
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { PriceData, PriceTransformers, PriceValidators, ApiResponse, ApiError, ERROR_CODES, API_TIMEOUTS, CONNECTIVITY_THRESHOLDS } from '@mandi-platform/shared';
import { config } from '../config/index';

export interface EnamApiResponse {
  success: boolean;
  data?: any[];
  message?: string;
  timestamp?: string;
}

export class EnamApiClient {
  private client: AxiosInstance;
  private retryCount: number = 0;

  constructor() {
    this.client = axios.create({
      baseURL: config.apis.enam.baseUrl,
      timeout: config.apis.enam.timeout,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': config.apis.enam.apiKey
      }
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor for logging and authentication
    this.client.interceptors.request.use(
      (config) => {
        console.log(`[eNAM API] ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling and retry logic
    this.client.interceptors.response.use(
      (response) => {
        this.retryCount = 0; // Reset retry count on success
        return response;
      },
      async (error) => {
        if (this.shouldRetry(error) && this.retryCount < config.apis.enam.retryAttempts) {
          this.retryCount++;
          console.log(`[eNAM API] Retry attempt ${this.retryCount}/${config.apis.enam.retryAttempts}`);
          
          await this.delay(config.apis.enam.retryDelay * this.retryCount);
          return this.client.request(error.config);
        }
        
        this.retryCount = 0;
        return Promise.reject(error);
      }
    );
  }

  private shouldRetry(error: any): boolean {
    return (
      error.code === 'ECONNABORTED' ||
      error.code === 'ENOTFOUND' ||
      (error.response && error.response.status >= 500)
    );
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Fetch current prices for a specific commodity
   */
  async getCommodityPrices(
    commodity: string,
    state?: string,
    district?: string
  ): Promise<ApiResponse<PriceData[]>> {
    try {
      const params: any = { commodity };
      if (state) params.state = state;
      if (district) params.district = district;

      const response: AxiosResponse<EnamApiResponse> = await this.client.get('/prices/current', {
        params
      });

      if (!response.data.success || !response.data.data) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.GOVERNMENT_API_UNAVAILABLE,
            message: response.data.message || 'No data available from eNAM API'
          },
          timestamp: new Date(),
          connectivityStatus: 'online'
        };
      }

      // Transform and validate data
      const priceData: PriceData[] = [];
      for (const rawData of response.data.data) {
        try {
          const normalized = PriceTransformers.normalizeGovernmentApiData(rawData, 'enam');
          const validated = PriceValidators.validatePriceData({
            ...normalized,
            priceId: this.generatePriceId(normalized)
          });
          priceData.push(validated);
        } catch (validationError) {
          console.warn('[eNAM API] Invalid price data:', validationError);
          // Continue processing other records
        }
      }

      return {
        success: true,
        data: priceData,
        timestamp: new Date(),
        connectivityStatus: 'online'
      };

    } catch (error: any) {
      console.error('[eNAM API] Error fetching prices:', error);
      
      return {
        success: false,
        error: {
          code: this.getErrorCode(error),
          message: error.message || 'Failed to fetch price data from eNAM',
          details: { originalError: error.code }
        },
        timestamp: new Date(),
        connectivityStatus: this.getConnectivityStatus(error)
      };
    }
  }

  /**
   * Fetch market list for a state
   */
  async getMarkets(state: string): Promise<ApiResponse<string[]>> {
    try {
      const response: AxiosResponse<EnamApiResponse> = await this.client.get('/markets', {
        params: { state }
      });

      if (!response.data.success || !response.data.data) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.GOVERNMENT_API_UNAVAILABLE,
            message: 'No market data available'
          },
          timestamp: new Date(),
          connectivityStatus: 'online'
        };
      }

      const markets = response.data.data.map((market: any) => market.name || market.market_name);

      return {
        success: true,
        data: markets,
        timestamp: new Date(),
        connectivityStatus: 'online'
      };

    } catch (error: any) {
      return {
        success: false,
        error: {
          code: this.getErrorCode(error),
          message: 'Failed to fetch market data'
        },
        timestamp: new Date(),
        connectivityStatus: this.getConnectivityStatus(error)
      };
    }
  }

  /**
   * Check API health and connectivity
   */
  async healthCheck(): Promise<ApiResponse<{ status: string; latency: number }>> {
    const startTime = Date.now();
    
    try {
      const response = await this.client.get('/health', { timeout: 3000 });
      const latency = Date.now() - startTime;

      return {
        success: true,
        data: {
          status: response.data.status || 'healthy',
          latency
        },
        timestamp: new Date(),
        connectivityStatus: latency < 3000 ? 'online' : 'limited'
      };

    } catch (error: any) {
      const latency = Date.now() - startTime;
      
      return {
        success: false,
        error: {
          code: ERROR_CODES.GOVERNMENT_API_UNAVAILABLE,
          message: 'eNAM API health check failed',
          details: { latency }
        },
        timestamp: new Date(),
        connectivityStatus: 'offline'
      };
    }
  }

  private generatePriceId(priceData: Partial<PriceData>): string {
    // Generate deterministic ID based on data attributes
    const key = `${priceData.commodity}-${priceData.market}-${priceData.date?.toISOString()}`;
    return Buffer.from(key).toString('base64').replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);
  }

  private getErrorCode(error: any): string {
    if (error.code === 'ECONNABORTED') return ERROR_CODES.NETWORK_TIMEOUT;
    if (error.code === 'ENOTFOUND') return ERROR_CODES.GOVERNMENT_API_UNAVAILABLE;
    if (error.response?.status === 429) return ERROR_CODES.RATE_LIMIT_EXCEEDED;
    return ERROR_CODES.GOVERNMENT_API_UNAVAILABLE;
  }

  private getConnectivityStatus(error: any): 'online' | 'offline' | 'limited' {
    if (error.code === 'ENOTFOUND') return 'offline';
    if (error.code === 'ECONNABORTED') return 'limited';
    if (error.response?.status >= 500) return 'limited';
    return 'online';
  }
}