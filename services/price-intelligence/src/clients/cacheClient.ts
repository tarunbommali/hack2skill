/**
 * Redis Cache Client for offline support and performance optimization
 * Validates: Requirements 1.2, 6.1, 6.2, 6.3
 */

import { createClient, RedisClientType } from 'redis';
import { PriceData, RegionalAnalysis, OfflineData, ApiResponse, ERROR_CODES, CACHE_DURATIONS } from '@mandi-platform/shared';
import { config } from '../config/index';

export class CacheClient {
  private client: RedisClientType;
  private isConnected: boolean = false;

  constructor() {
    this.client = createClient({
      socket: {
        host: config.redis.host,
        port: config.redis.port
      },
      password: config.redis.password,
      database: config.redis.db
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.client.on('connect', () => {
      console.log('[Cache] Connected to Redis');
      this.isConnected = true;
    });

    this.client.on('error', (error) => {
      // Suppress connection refused errors which are expected in offline mode
      const msg = error.message || String(error);
      if (msg.includes('ECONNREFUSED')) {
        // Only log once or just set flag
        if (this.isConnected) {
          console.warn('[Cache] Redis connection lost - switching to offline mode');
        }
      } else {
        console.error('[Cache] Redis error:', error);
      }
      this.isConnected = false;
    });

    this.client.on('end', () => {
      console.log('[Cache] Redis connection closed');
      this.isConnected = false;
    });
  }

  async connect(): Promise<void> {
    try {
      await this.client.connect();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn('[Cache] Redis not available - running without cache:', errorMessage);
      this.isConnected = false;
      // Don't throw - allow service to run without Redis
    }
  }

  async disconnect(): Promise<void> {
    if (this.isConnected) {
      await this.client.disconnect();
    }
  }

  /**
   * Cache price data with TTL
   */
  async cachePriceData(
    key: string,
    data: PriceData[],
    ttlSeconds: number = config.cache.priceDataTtl
  ): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const cacheData: OfflineData<PriceData[]> = {
        data,
        cachedAt: new Date(),
        expiresAt: new Date(Date.now() + ttlSeconds * 1000),
        isStale: false,
        source: 'enam'
      };

      await this.client.setEx(
        `price:${key}`,
        ttlSeconds,
        JSON.stringify(cacheData, this.dateReplacer)
      );

      return true;
    } catch (error) {
      console.error('[Cache] Failed to cache price data:', error);
      return false;
    }
  }

  /**
   * Retrieve cached price data
   */
  async getCachedPriceData(key: string): Promise<OfflineData<PriceData[]> | null> {
    if (!this.isConnected) return null;

    try {
      const cached = await this.client.get(`price:${key}`);
      if (!cached) return null;

      const data: OfflineData<PriceData[]> = JSON.parse(cached, this.dateReviver);

      // Check if data is stale
      const now = new Date();
      data.isStale = now > data.expiresAt;

      return data;
    } catch (error) {
      console.error('[Cache] Failed to retrieve cached price data:', error);
      return null;
    }
  }

  /**
   * Cache regional analysis data
   */
  async cacheRegionalAnalysis(
    commodity: string,
    baseMarket: string,
    analysis: RegionalAnalysis,
    ttlSeconds: number = config.cache.regionalAnalysisTtl
  ): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const key = `analysis:${commodity}:${baseMarket}`;
      const cacheData: OfflineData<RegionalAnalysis> = {
        data: analysis,
        cachedAt: new Date(),
        expiresAt: new Date(Date.now() + ttlSeconds * 1000),
        isStale: false,
        source: 'enam'
      };

      await this.client.setEx(
        key,
        ttlSeconds,
        JSON.stringify(cacheData, this.dateReplacer)
      );

      return true;
    } catch (error) {
      console.error('[Cache] Failed to cache regional analysis:', error);
      return false;
    }
  }

  /**
   * Retrieve cached regional analysis
   */
  async getCachedRegionalAnalysis(
    commodity: string,
    baseMarket: string
  ): Promise<OfflineData<RegionalAnalysis> | null> {
    if (!this.isConnected) return null;

    try {
      const key = `analysis:${commodity}:${baseMarket}`;
      const cached = await this.client.get(key);
      if (!cached) return null;

      const data: OfflineData<RegionalAnalysis> = JSON.parse(cached, this.dateReviver);

      // Check if data is stale
      const now = new Date();
      data.isStale = now > data.expiresAt;

      return data;
    } catch (error) {
      console.error('[Cache] Failed to retrieve cached regional analysis:', error);
      return null;
    }
  }

  /**
   * Store data for offline access (24-hour retention)
   */
  async storeOfflineData(
    key: string,
    data: any,
    ttlSeconds: number = config.cache.offlineDataTtl
  ): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const offlineData: OfflineData<any> = {
        data,
        cachedAt: new Date(),
        expiresAt: new Date(Date.now() + ttlSeconds * 1000),
        isStale: false,
        source: 'enam'
      };

      await this.client.setEx(
        `offline:${key}`,
        ttlSeconds,
        JSON.stringify(offlineData, this.dateReplacer)
      );

      return true;
    } catch (error) {
      console.error('[Cache] Failed to store offline data:', error);
      return false;
    }
  }

  /**
   * Retrieve offline data
   */
  async getOfflineData(key: string): Promise<OfflineData<any> | null> {
    if (!this.isConnected) return null;

    try {
      const cached = await this.client.get(`offline:${key}`);
      if (!cached) return null;

      const data: OfflineData<any> = JSON.parse(cached, this.dateReviver);

      // Mark as stale if expired but still return it for offline use
      const now = new Date();
      data.isStale = now > data.expiresAt;

      return data;
    } catch (error) {
      console.error('[Cache] Failed to retrieve offline data:', error);
      return null;
    }
  }

  /**
   * Clear expired cache entries
   */
  async clearExpiredCache(): Promise<number> {
    if (!this.isConnected) return 0;

    try {
      // Redis automatically handles TTL expiration, but we can manually clean up if needed
      const keys = await this.client.keys('*');
      let deletedCount = 0;

      for (const key of keys) {
        const ttl = await this.client.ttl(key);
        if (ttl === -1) { // Key exists but has no TTL
          await this.client.del(key);
          deletedCount++;
        }
      }

      return deletedCount;
    } catch (error) {
      console.error('[Cache] Failed to clear expired cache:', error);
      return 0;
    }
  }

  /**
   * Get cache statistics
   */
  async getCacheStats(): Promise<{
    totalKeys: number;
    memoryUsage: string;
    hitRate: number;
    isConnected: boolean;
  }> {
    if (!this.isConnected) {
      return {
        totalKeys: 0,
        memoryUsage: '0B',
        hitRate: 0,
        isConnected: false
      };
    }

    try {
      const info = await this.client.info('memory');
      const keyCount = await this.client.dbSize();

      // Parse memory usage from info string
      const memoryMatch = info.match(/used_memory_human:([^\r\n]+)/);
      const memoryUsage = memoryMatch ? memoryMatch[1] : '0B';

      return {
        totalKeys: keyCount,
        memoryUsage,
        hitRate: 0, // Would need to track hits/misses for accurate calculation
        isConnected: true
      };
    } catch (error) {
      console.error('[Cache] Failed to get cache stats:', error);
      return {
        totalKeys: 0,
        memoryUsage: '0B',
        hitRate: 0,
        isConnected: false
      };
    }
  }

  /**
   * JSON serialization helper for Date objects
   */
  private dateReplacer(key: string, value: any): any {
    if (value instanceof Date) {
      return { __type: 'Date', value: value.toISOString() };
    }
    return value;
  }

  /**
   * JSON deserialization helper for Date objects
   */
  private dateReviver(key: string, value: any): any {
    if (value && value.__type === 'Date') {
      return new Date(value.value);
    }
    return value;
  }
}