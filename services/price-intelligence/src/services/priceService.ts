/**
 * Price Intelligence Service - Core business logic
 * Validates: Requirements 1.1, 1.2, 2.1, 2.2, 2.3, 2.5
 */

import { PriceData, RegionalAnalysis, MarketComparison, ArbitrageOpportunity, PriceValidators, ApiResponse, Location, ERROR_CODES, PRICE_THRESHOLDS } from '@mandi-platform/shared';
import { EnamApiClient } from '../clients/enamClient';
import { CacheClient } from '../clients/cacheClient';
import { AnalysisEngine } from './analysisEngine';

export class PriceService {
  private enamClient: EnamApiClient;
  private cacheClient: CacheClient;
  private analysisEngine: AnalysisEngine;

  constructor() {
    this.enamClient = new EnamApiClient();
    this.cacheClient = new CacheClient();
    this.analysisEngine = new AnalysisEngine();
  }

  async initialize(): Promise<void> {
    await this.cacheClient.connect();
  }

  async shutdown(): Promise<void> {
    await this.cacheClient.disconnect();
  }

  /**
   * Get current prices for a commodity with caching support
   */
  async getCommodityPrices(
    commodity: string,
    location?: Location
  ): Promise<ApiResponse<PriceData[]>> {
    const cacheKey = `${commodity}-${location?.state || 'all'}-${location?.district || 'all'}`;
    
    try {
      // Try to get from cache first
      const cachedData = await this.cacheClient.getCachedPriceData(cacheKey);
      
      if (cachedData && !cachedData.isStale) {
        return {
          success: true,
          data: cachedData.data,
          timestamp: new Date(),
          fromCache: true,
          dataAge: Math.floor((Date.now() - cachedData.cachedAt.getTime()) / (1000 * 60)),
          connectivityStatus: 'online'
        };
      }

      // Fetch fresh data from API
      const apiResponse = await this.enamClient.getCommodityPrices(
        commodity,
        location?.state,
        location?.district
      );

      if (apiResponse.success && apiResponse.data) {
        // Cache the fresh data
        await this.cacheClient.cachePriceData(cacheKey, apiResponse.data);
        
        // Also store for offline access
        await this.cacheClient.storeOfflineData(cacheKey, apiResponse.data);

        return apiResponse;
      }

      // If API failed but we have stale cache data, return it with warning
      if (cachedData && cachedData.isStale) {
        return {
          success: true,
          data: cachedData.data,
          timestamp: new Date(),
          fromCache: true,
          dataAge: Math.floor((Date.now() - cachedData.cachedAt.getTime()) / (1000 * 60)),
          connectivityStatus: 'limited',
          error: {
            code: ERROR_CODES.PRICE_DATA_STALE,
            message: 'Using stale cached data due to API unavailability'
          }
        };
      }

      return apiResponse;

    } catch (error: any) {
      console.error('[PriceService] Error getting commodity prices:', error);
      
      // Try to return offline data as last resort
      const offlineData = await this.cacheClient.getOfflineData(cacheKey);
      if (offlineData) {
        return {
          success: true,
          data: offlineData.data,
          timestamp: new Date(),
          fromCache: true,
          dataAge: Math.floor((Date.now() - offlineData.cachedAt.getTime()) / (1000 * 60)),
          connectivityStatus: 'offline',
          error: {
            code: ERROR_CODES.OFFLINE_MODE,
            message: 'Using offline cached data'
          }
        };
      }

      return {
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_DATA,
          message: 'No price data available'
        },
        timestamp: new Date(),
        connectivityStatus: 'offline'
      };
    }
  }

  /**
   * Perform regional price analysis with profit calculations
   */
  async performRegionalAnalysis(
    commodity: string,
    baseLocation: Location,
    maxDistance: number = 200
  ): Promise<ApiResponse<RegionalAnalysis>> {
    const cacheKey = `${commodity}-${baseLocation.state}-${baseLocation.district}`;
    
    try {
      // Check cache first
      const cachedAnalysis = await this.cacheClient.getCachedRegionalAnalysis(commodity, baseLocation.nearestMandi);
      
      if (cachedAnalysis && !cachedAnalysis.isStale) {
        return {
          success: true,
          data: cachedAnalysis.data,
          timestamp: new Date(),
          fromCache: true,
          connectivityStatus: 'online'
        };
      }

      // Get base market price
      const basePriceResponse = await this.getCommodityPrices(commodity, baseLocation);
      if (!basePriceResponse.success || !basePriceResponse.data?.length) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.INSUFFICIENT_DATA,
            message: 'No base market price data available'
          },
          timestamp: new Date(),
          connectivityStatus: 'online'
        };
      }

      const basePrice = basePriceResponse.data[0];

      // Get nearby markets (simplified - in real implementation, would use geolocation)
      const nearbyMarkets = await this.getNearbyMarkets(baseLocation, maxDistance);
      const comparisons: MarketComparison[] = [];

      for (const market of nearbyMarkets) {
        const marketPriceResponse = await this.getCommodityPrices(commodity, {
          state: market.state,
          district: market.district,
          nearestMandi: market.name
        });

        if (marketPriceResponse.success && marketPriceResponse.data?.length) {
          const marketPrice = marketPriceResponse.data[0];
          const transportCost = this.calculateTransportCost(market.distance, commodity);
          
          const profitCalc = PriceValidators.validateProfitCalculation(
            basePrice.pricePerUnit,
            marketPrice.pricePerUnit,
            transportCost
          );

          if (profitCalc.isValid) {
            comparisons.push({
              market: market.name,
              distance: market.distance,
              transportCost,
              pricePerUnit: marketPrice.pricePerUnit,
              netProfit: profitCalc.netProfit,
              travelTime: this.calculateTravelTime(market.distance)
            });
          }
        }
      }

      // Sort by net profit (descending)
      comparisons.sort((a, b) => b.netProfit - a.netProfit);

      // Generate recommendations using advanced analysis
      const priceHistory = [basePrice]; // In production, would fetch historical data
      const priceAnalysis = this.analysisEngine.analyzePriceTrends(priceHistory);
      const recommendations = this.analysisEngine.generateDetailedRecommendations(comparisons, basePrice, priceAnalysis);

      const analysis: RegionalAnalysis = {
        analysisId: this.generateAnalysisId(),
        commodity,
        baseMarket: baseLocation.nearestMandi,
        comparisons: comparisons.slice(0, 5), // Top 5 markets
        recommendations,
        generatedAt: new Date()
      };

      // Cache the analysis
      await this.cacheClient.cacheRegionalAnalysis(commodity, baseLocation.nearestMandi, analysis);

      return {
        success: true,
        data: analysis,
        timestamp: new Date(),
        connectivityStatus: 'online'
      };

    } catch (error: any) {
      console.error('[PriceService] Error performing regional analysis:', error);
      
      return {
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_DATA,
          message: 'Failed to perform regional analysis'
        },
        timestamp: new Date(),
        connectivityStatus: 'offline'
      };
    }
  }

  /**
   * Get nearby markets (simplified implementation)
   */
  private async getNearbyMarkets(
    baseLocation: Location,
    maxDistance: number
  ): Promise<Array<{ name: string; state: string; district: string; distance: number }>> {
    // Simplified implementation - in production, would use geolocation services
    const mockMarkets = [
      { name: 'Mumbai APMC', state: 'Maharashtra', district: 'Mumbai', distance: 50 },
      { name: 'Pune APMC', state: 'Maharashtra', district: 'Pune', distance: 120 },
      { name: 'Nashik APMC', state: 'Maharashtra', district: 'Nashik', distance: 180 },
      { name: 'Aurangabad APMC', state: 'Maharashtra', district: 'Aurangabad', distance: 200 },
      { name: 'Kolhapur APMC', state: 'Maharashtra', district: 'Kolhapur', distance: 250 }
    ];

    return mockMarkets.filter(market => 
      market.distance <= maxDistance && 
      market.name !== baseLocation.nearestMandi
    );
  }

  /**
   * Calculate transportation cost based on distance
   */
  private calculateTransportCost(distance: number, commodity: string = 'default'): number {
    const transportDetails = this.analysisEngine.calculateTransportationCost(distance, commodity);
    return transportDetails.total;
  }

  /**
   * Calculate travel time based on distance
   */
  private calculateTravelTime(distance: number): number {
    // Assuming average speed of 40 km/h on Indian highways
    const averageSpeed = 40;
    return Math.round((distance / averageSpeed) * 60); // Return in minutes
  }

  /**
   * Generate arbitrage recommendations
   */
  private generateArbitrageRecommendations(
    comparisons: MarketComparison[],
    basePrice: PriceData
  ): ArbitrageOpportunity[] {
    const recommendations: ArbitrageOpportunity[] = [];

    for (const comparison of comparisons) {
      const profitPercentage = (comparison.netProfit / basePrice.pricePerUnit) * 100;
      
      if (profitPercentage >= PRICE_THRESHOLDS.PROFITABLE_DIFFERENTIAL * 100) {
        let riskLevel: 'low' | 'medium' | 'high' = 'medium';
        
        if (comparison.distance < 100 && profitPercentage > 20) {
          riskLevel = 'low';
        } else if (comparison.distance > 200 || profitPercentage < 15) {
          riskLevel = 'high';
        }

        recommendations.push({
          targetMarket: comparison.market,
          commodity: basePrice.commodity,
          profitMargin: comparison.netProfit,
          profitPercentage,
          recommendation: this.generateRecommendationText(comparison, profitPercentage),
          riskLevel
        });
      }
    }

    return recommendations.slice(0, 3); // Top 3 recommendations
  }

  /**
   * Generate human-readable recommendation text
   */
  private generateRecommendationText(
    comparison: MarketComparison,
    profitPercentage: number
  ): string {
    const hours = Math.floor(comparison.travelTime / 60);
    const minutes = comparison.travelTime % 60;
    
    return `Sell at ${comparison.market} for ${profitPercentage.toFixed(1)}% profit. ` +
           `Distance: ${comparison.distance}km (${hours}h ${minutes}m travel). ` +
           `Transport cost: ₹${comparison.transportCost}/quintal.`;
  }

  /**
   * Generate unique analysis ID
   */
  private generateAnalysisId(): string {
    return `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Health check for the service
   */
  async healthCheck(): Promise<ApiResponse<{ status: string; services: any }>> {
    try {
      const enamHealth = await this.enamClient.healthCheck();
      const cacheStats = await this.cacheClient.getCacheStats();

      return {
        success: true,
        data: {
          status: 'healthy',
          services: {
            enam: enamHealth.success ? 'healthy' : 'unhealthy',
            cache: cacheStats.isConnected ? 'healthy' : 'unhealthy'
          }
        },
        timestamp: new Date(),
        connectivityStatus: 'online'
      };
    } catch (error) {
      return {
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_DATA,
          message: 'Service health check failed'
        },
        timestamp: new Date(),
        connectivityStatus: 'offline'
      };
    }
  }
}