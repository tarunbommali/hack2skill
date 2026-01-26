/**
 * Market Trend Analysis Service
 * Validates: Requirements 8.5
 */

import { PriceData, PRICE_THRESHOLDS } from '@mandi-platform/shared';

export interface MarketTrend {
  commodity: string;
  location: string;
  currentPrice: number;
  previousPrice: number;
  trend: 'rising' | 'falling' | 'stable';
  significance: number; // 0-1 scale
  duration: number; // days
  confidence: number; // 0-1 scale
  analysis: string;
}

export interface TrendPattern {
  type: 'seasonal' | 'cyclical' | 'irregular' | 'linear';
  strength: number;
  description: string;
}

export class TrendAnalyzer {
  private priceHistory: Map<string, PriceData[]> = new Map();
  private trendCache: Map<string, MarketTrend> = new Map();
  
  private readonly MAX_CACHE_SIZE = 10000;
  private readonly MAX_HISTORY_PER_KEY = 100;

  /**
   * Analyze market trends for all commodities
   */
  async analyzeMarketTrends(): Promise<MarketTrend[]> {
    const trends: MarketTrend[] = [];
    
    for (const [key, history] of this.priceHistory.entries()) {
      if (history.length < 7) continue; // Need at least a week of data
      
      const trend = await this.analyzeCommodityTrend(key, history);
      if (trend) {
        trends.push(trend);
        this.trendCache.set(key, trend);
      }
    }
    
    return trends;
  }

  /**
   * Analyze trend for specific commodity and location
   */
  async analyzeCommodityTrend(key: string, history: PriceData[]): Promise<MarketTrend | null> {
    if (history.length < 2) return null;

    const [commodity, location] = key.split('|');
    const sortedHistory = history.sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    const currentPrice = sortedHistory[sortedHistory.length - 1].price;
    const previousPrice = sortedHistory[sortedHistory.length - 2].price;
    
    // Calculate trend direction and strength
    const trendAnalysis = this.calculateTrendDirection(sortedHistory);
    const significance = this.calculateTrendSignificance(sortedHistory);
    const confidence = this.calculateTrendConfidence(sortedHistory);
    
    return {
      commodity,
      location,
      currentPrice,
      previousPrice,
      trend: trendAnalysis.direction,
      significance,
      duration: trendAnalysis.duration,
      confidence,
      analysis: this.generateTrendAnalysis(trendAnalysis, significance, confidence)
    };
  }

  /**
   * Add price data for trend analysis
   */
  addPriceData(priceData: PriceData): void {
    const key = `${priceData.commodity}|${priceData.location.nearestMandi}`;
    
    if (!this.priceHistory.has(key)) {
      this.priceHistory.set(key, []);
    }
    
    const history = this.priceHistory.get(key)!;
    history.push(priceData);
    
    // Keep only last 30 days of data
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    this.priceHistory.set(key, history.filter(data => 
      new Date(data.timestamp) > thirtyDaysAgo
    ));
  }

  /**
   * Calculate trend direction and duration
   */
  private calculateTrendDirection(history: PriceData[]): { direction: 'rising' | 'falling' | 'stable'; duration: number } {
    if (history.length < 3) {
      return { direction: 'stable', duration: 0 };
    }

    const prices = history.map(h => h.price);
    const changes = [];
    
    for (let i = 1; i < prices.length; i++) {
      changes.push(prices[i] - prices[i - 1]);
    }
    
    const positiveChanges = changes.filter(c => c > 0).length;
    const negativeChanges = changes.filter(c => c < 0).length;
    const totalChanges = changes.length;
    
    // Determine trend direction
    let direction: 'rising' | 'falling' | 'stable';
    if (positiveChanges / totalChanges > 0.6) {
      direction = 'rising';
    } else if (negativeChanges / totalChanges > 0.6) {
      direction = 'falling';
    } else {
      direction = 'stable';
    }
    
    // Calculate trend duration
    let duration = 0;
    const currentTrend = direction;
    
    for (let i = changes.length - 1; i >= 0; i--) {
      const change = changes[i];
      const changeDirection = change > 0 ? 'rising' : change < 0 ? 'falling' : 'stable';
      
      if (changeDirection === currentTrend || currentTrend === 'stable') {
        duration++;
      } else {
        break;
      }
    }
    
    return { direction, duration };
  }

  /**
   * Calculate trend significance (0-1 scale)
   */
  private calculateTrendSignificance(history: PriceData[]): number {
    if (history.length < 2) return 0;

    const prices = history.map(h => h.price);
    const firstPrice = prices[0];
    const lastPrice = prices[prices.length - 1];
    
    const totalChange = Math.abs(lastPrice - firstPrice) / firstPrice;
    
    // Normalize significance based on price threshold
    const significance = Math.min(totalChange / PRICE_THRESHOLDS.SIGNIFICANT_CHANGE, 1);
    
    return significance;
  }

  /**
   * Calculate trend confidence (0-1 scale)
   */
  private calculateTrendConfidence(history: PriceData[]): number {
    if (history.length < 3) return 0;

    const prices = history.map(h => h.price);
    
    // Calculate R-squared for linear regression
    const n = prices.length;
    const x = Array.from({ length: n }, (_, i) => i);
    const y = prices;
    
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumYY = y.reduce((sum, yi) => sum + yi * yi, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    // Calculate R-squared
    const yMean = sumY / n;
    const ssRes = y.reduce((sum, yi, i) => {
      const predicted = slope * x[i] + intercept;
      return sum + Math.pow(yi - predicted, 2);
    }, 0);
    
    const ssTot = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
    
    const rSquared = ssTot === 0 ? 0 : 1 - (ssRes / ssTot);
    
    return Math.max(0, Math.min(1, rSquared));
  }

  /**
   * Generate human-readable trend analysis
   */
  private generateTrendAnalysis(
    trendData: { direction: string; duration: number },
    significance: number,
    confidence: number
  ): string {
    const { direction, duration } = trendData;
    
    let analysis = `Price trend is ${direction}`;
    
    if (duration > 0) {
      analysis += ` for ${duration} day${duration > 1 ? 's' : ''}`;
    }
    
    if (significance > 0.7) {
      analysis += ' with high significance';
    } else if (significance > 0.4) {
      analysis += ' with moderate significance';
    } else {
      analysis += ' with low significance';
    }
    
    if (confidence > 0.8) {
      analysis += ' and high confidence';
    } else if (confidence > 0.5) {
      analysis += ' and moderate confidence';
    } else {
      analysis += ' and low confidence';
    }
    
    // Add recommendations
    if (direction === 'rising' && significance > 0.5) {
      analysis += '. Consider selling if you have stock.';
    } else if (direction === 'falling' && significance > 0.5) {
      analysis += '. Good time to buy if you need the commodity.';
    } else {
      analysis += '. Monitor for further changes.';
    }
    
    return analysis;
  }

  /**
   * Detect trend patterns
   */
  detectTrendPatterns(history: PriceData[]): TrendPattern[] {
    const patterns: TrendPattern[] = [];
    
    if (history.length < 14) return patterns;
    
    // Detect seasonal patterns
    const seasonalPattern = this.detectSeasonalPattern(history);
    if (seasonalPattern) {
      patterns.push(seasonalPattern);
    }
    
    // Detect cyclical patterns
    const cyclicalPattern = this.detectCyclicalPattern(history);
    if (cyclicalPattern) {
      patterns.push(cyclicalPattern);
    }
    
    return patterns;
  }

  /**
   * Detect seasonal price patterns
   */
  private detectSeasonalPattern(history: PriceData[]): TrendPattern | null {
    // Group prices by day of week or month
    const monthlyPrices: { [key: number]: number[] } = {};
    
    history.forEach(data => {
      const month = new Date(data.timestamp).getMonth();
      if (!monthlyPrices[month]) {
        monthlyPrices[month] = [];
      }
      monthlyPrices[month].push(data.price);
    });
    
    // Calculate average prices by month
    const monthlyAverages = Object.entries(monthlyPrices).map(([month, prices]) => ({
      month: parseInt(month),
      average: prices.reduce((a, b) => a + b, 0) / prices.length
    }));
    
    if (monthlyAverages.length < 3) return null;
    
    // Calculate variance to determine if there's a seasonal pattern
    const overallAverage = monthlyAverages.reduce((sum, m) => sum + m.average, 0) / monthlyAverages.length;
    const variance = monthlyAverages.reduce((sum, m) => sum + Math.pow(m.average - overallAverage, 2), 0) / monthlyAverages.length;
    const coefficient = Math.sqrt(variance) / overallAverage;
    
    if (coefficient > 0.1) { // 10% coefficient of variation indicates seasonality
      return {
        type: 'seasonal',
        strength: Math.min(coefficient * 5, 1), // Normalize to 0-1
        description: `Seasonal price variation detected with ${(coefficient * 100).toFixed(1)}% coefficient of variation`
      };
    }
    
    return null;
  }

  /**
   * Detect cyclical price patterns
   */
  private detectCyclicalPattern(history: PriceData[]): TrendPattern | null {
    // Simple cycle detection using moving averages
    const prices = history.map(h => h.price);
    const shortMA = this.calculateMovingAverage(prices, 5);
    const longMA = this.calculateMovingAverage(prices, 10);
    
    if (shortMA.length < 5 || longMA.length < 5) return null;
    
    // Count crossovers
    let crossovers = 0;
    for (let i = 1; i < Math.min(shortMA.length, longMA.length); i++) {
      const prevDiff = shortMA[i - 1] - longMA[i - 1];
      const currDiff = shortMA[i] - longMA[i];
      
      if ((prevDiff > 0 && currDiff < 0) || (prevDiff < 0 && currDiff > 0)) {
        crossovers++;
      }
    }
    
    const cyclicalStrength = crossovers / Math.min(shortMA.length, longMA.length);
    
    if (cyclicalStrength > 0.2) {
      return {
        type: 'cyclical',
        strength: Math.min(cyclicalStrength * 2, 1),
        description: `Cyclical pattern detected with ${crossovers} crossovers in ${Math.min(shortMA.length, longMA.length)} periods`
      };
    }
    
    return null;
  }

  /**
   * Calculate moving average
   */
  private calculateMovingAverage(prices: number[], period: number): number[] {
    const result: number[] = [];
    
    for (let i = period - 1; i < prices.length; i++) {
      const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
      result.push(sum / period);
    }
    
    return result;
  }

  /**
   * Get cached trend for commodity/location
   */
  getCachedTrend(commodity: string, location: string): MarketTrend | null {
    const key = `${commodity}|${location}`;
    return this.trendCache.get(key) || null;
  }

  /**
   * Clear old trend data
   */
  clearOldData(): void {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    for (const [key, history] of this.priceHistory.entries()) {
      const filteredHistory = history.filter(data => 
        new Date(data.timestamp) > sevenDaysAgo
      );
      
      if (filteredHistory.length === 0) {
        this.priceHistory.delete(key);
        this.trendCache.delete(key);
      } else {
        this.priceHistory.set(key, filteredHistory);
      }
    }
  }
}