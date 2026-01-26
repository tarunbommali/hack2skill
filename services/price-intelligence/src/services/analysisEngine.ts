/**
 * Advanced Regional Price Analysis Engine
 * Validates: Requirements 2.1, 2.2, 2.3, 2.5
 */

import { PriceData, MarketComparison, ArbitrageOpportunity, Location, PRICE_THRESHOLDS } from '@mandi-platform/shared';

export interface MarketDistance {
  market: string;
  state: string;
  district: string;
  distance: number;
  coordinates?: { lat: number; lng: number };
}

export interface PriceAnalysisResult {
  averagePrice: number;
  priceRange: { min: number; max: number };
  volatility: number;
  trend: 'rising' | 'falling' | 'stable';
  confidence: number;
}

export class AnalysisEngine {
  
  /**
   * Calculate market distances using Haversine formula
   */
  calculateDistance(
    location1: { lat: number; lng: number },
    location2: { lat: number; lng: number }
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(location2.lat - location1.lat);
    const dLng = this.toRadians(location2.lng - location1.lng);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(location1.lat)) * Math.cos(this.toRadians(location2.lat)) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Advanced transportation cost calculation
   */
  calculateTransportationCost(
    distance: number,
    commodity: string,
    quantity: number = 1,
    fuelPrice: number = 100 // ₹ per liter
  ): {
    fuelCost: number;
    driverCost: number;
    vehicleWear: number;
    tolls: number;
    total: number;
  } {
    // Vehicle specifications based on commodity type
    const vehicleSpecs = this.getVehicleSpecs(commodity);
    
    const fuelCost = (distance / vehicleSpecs.mileage) * fuelPrice * 2; // Round trip
    const driverCost = Math.ceil(distance / 400) * 1000; // ₹1000 per day
    const vehicleWear = distance * 2; // ₹2 per km
    const tolls = Math.floor(distance / 100) * 50; // ₹50 per 100km
    
    const total = (fuelCost + driverCost + vehicleWear + tolls) * quantity;
    
    return {
      fuelCost,
      driverCost,
      vehicleWear,
      tolls,
      total
    };
  }

  private getVehicleSpecs(commodity: string): { capacity: number; mileage: number } {
    // Different vehicles for different commodities
    const specs: Record<string, { capacity: number; mileage: number }> = {
      'Rice': { capacity: 10, mileage: 8 }, // Truck
      'Wheat': { capacity: 10, mileage: 8 },
      'Onion': { capacity: 5, mileage: 12 }, // Smaller vehicle
      'Potato': { capacity: 5, mileage: 12 },
      'Cotton': { capacity: 15, mileage: 6 }, // Large truck
      'default': { capacity: 8, mileage: 10 }
    };
    
    return specs[commodity] || specs.default;
  }

  /**
   * Analyze price trends and volatility
   */
  analyzePriceTrends(priceHistory: PriceData[]): PriceAnalysisResult {
    if (priceHistory.length === 0) {
      return {
        averagePrice: 0,
        priceRange: { min: 0, max: 0 },
        volatility: 0,
        trend: 'stable',
        confidence: 0
      };
    }

    // Sort by date
    const sortedPrices = priceHistory.sort((a, b) => a.date.getTime() - b.date.getTime());
    const prices = sortedPrices.map(p => p.pricePerUnit);
    
    // Calculate statistics
    const averagePrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    // Calculate volatility (standard deviation)
    const variance = prices.reduce((sum, price) => sum + Math.pow(price - averagePrice, 2), 0) / prices.length;
    const volatility = Math.sqrt(variance) / averagePrice * 100; // As percentage
    
    // Determine trend
    const recentPrices = prices.slice(-5); // Last 5 data points
    const oldPrices = prices.slice(0, 5); // First 5 data points
    
    let trend: 'rising' | 'falling' | 'stable' = 'stable';
    if (recentPrices.length > 0 && oldPrices.length > 0) {
      const recentAvg = recentPrices.reduce((sum, p) => sum + p, 0) / recentPrices.length;
      const oldAvg = oldPrices.reduce((sum, p) => sum + p, 0) / oldPrices.length;
      const changePercent = ((recentAvg - oldAvg) / oldAvg) * 100;
      
      if (changePercent > 5) trend = 'rising';
      else if (changePercent < -5) trend = 'falling';
    }
    
    // Calculate confidence based on data points and consistency
    const confidence = Math.min(100, (priceHistory.length / 30) * 100 * (1 - volatility / 100));
    
    return {
      averagePrice,
      priceRange: { min: minPrice, max: maxPrice },
      volatility,
      trend,
      confidence: Math.max(0, confidence)
    };
  }

  /**
   * Generate market opportunity scores
   */
  calculateOpportunityScore(
    comparison: MarketComparison,
    priceAnalysis: PriceAnalysisResult,
    riskTolerance: 'low' | 'medium' | 'high' = 'medium'
  ): number {
    const profitPercentage = (comparison.netProfit / comparison.pricePerUnit) * 100;
    
    // Base score from profit percentage
    let score = Math.min(100, profitPercentage * 2);
    
    // Adjust for distance (closer is better)
    const distancePenalty = Math.min(50, comparison.distance / 10);
    score -= distancePenalty;
    
    // Adjust for volatility (lower volatility is better for conservative traders)
    const volatilityAdjustment = riskTolerance === 'low' ? priceAnalysis.volatility * -0.5 : 0;
    score += volatilityAdjustment;
    
    // Adjust for trend (rising prices in target market are good)
    const trendBonus = priceAnalysis.trend === 'rising' ? 10 : 
                      priceAnalysis.trend === 'falling' ? -10 : 0;
    score += trendBonus;
    
    // Adjust for confidence
    score *= (priceAnalysis.confidence / 100);
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Generate detailed recommendations with risk assessment
   */
  generateDetailedRecommendations(
    comparisons: MarketComparison[],
    basePrice: PriceData,
    priceAnalysis: PriceAnalysisResult
  ): ArbitrageOpportunity[] {
    const recommendations: ArbitrageOpportunity[] = [];
    
    for (const comparison of comparisons) {
      const profitPercentage = (comparison.netProfit / basePrice.pricePerUnit) * 100;
      
      if (profitPercentage >= PRICE_THRESHOLDS.PROFITABLE_DIFFERENTIAL * 100) {
        const opportunityScore = this.calculateOpportunityScore(comparison, priceAnalysis);
        
        let riskLevel: 'low' | 'medium' | 'high' = 'medium';
        
        // Risk assessment based on multiple factors
        if (comparison.distance < 100 && 
            profitPercentage > 20 && 
            priceAnalysis.volatility < 10 &&
            opportunityScore > 70) {
          riskLevel = 'low';
        } else if (comparison.distance > 200 || 
                   profitPercentage < 15 || 
                   priceAnalysis.volatility > 25 ||
                   opportunityScore < 40) {
          riskLevel = 'high';
        }

        const recommendation = this.generateAdvancedRecommendationText(
          comparison, 
          profitPercentage, 
          priceAnalysis,
          opportunityScore
        );

        recommendations.push({
          targetMarket: comparison.market,
          commodity: basePrice.commodity,
          profitMargin: comparison.netProfit,
          profitPercentage,
          recommendation,
          riskLevel
        });
      }
    }

    // Sort by opportunity score (highest first)
    return recommendations
      .sort((a, b) => {
        const scoreA = this.calculateOpportunityScore(
          comparisons.find(c => c.market === a.targetMarket)!,
          priceAnalysis
        );
        const scoreB = this.calculateOpportunityScore(
          comparisons.find(c => c.market === b.targetMarket)!,
          priceAnalysis
        );
        return scoreB - scoreA;
      })
      .slice(0, 3); // Top 3 recommendations
  }

  private generateAdvancedRecommendationText(
    comparison: MarketComparison,
    profitPercentage: number,
    priceAnalysis: PriceAnalysisResult,
    opportunityScore: number
  ): string {
    const hours = Math.floor(comparison.travelTime / 60);
    const minutes = comparison.travelTime % 60;
    
    let recommendation = `Sell at ${comparison.market} for ${profitPercentage.toFixed(1)}% profit (₹${comparison.netProfit}/quintal). `;
    recommendation += `Distance: ${comparison.distance}km (${hours}h ${minutes}m). `;
    recommendation += `Transport cost: ₹${comparison.transportCost}/quintal. `;
    
    // Add market insights
    if (priceAnalysis.trend === 'rising') {
      recommendation += `Market trend: Rising (good timing). `;
    } else if (priceAnalysis.trend === 'falling') {
      recommendation += `Market trend: Falling (act quickly). `;
    }
    
    if (priceAnalysis.volatility > 20) {
      recommendation += `High volatility (${priceAnalysis.volatility.toFixed(1)}%) - monitor closely. `;
    }
    
    // Add opportunity score
    recommendation += `Opportunity score: ${opportunityScore.toFixed(0)}/100.`;
    
    return recommendation;
  }

  /**
   * Calculate seasonal price adjustments
   */
  calculateSeasonalAdjustment(
    commodity: string,
    currentDate: Date = new Date()
  ): { factor: number; season: string; explanation: string } {
    const month = currentDate.getMonth() + 1; // 1-12
    
    // Seasonal patterns for major commodities
    const seasonalPatterns: Record<string, Record<number, { factor: number; season: string }>> = {
      'Rice': {
        1: { factor: 1.1, season: 'Post-harvest premium' },
        4: { factor: 0.9, season: 'Kharif preparation' },
        7: { factor: 1.0, season: 'Monsoon stability' },
        10: { factor: 1.2, season: 'Festival demand' }
      },
      'Wheat': {
        1: { factor: 1.0, season: 'Winter crop growing' },
        4: { factor: 1.3, season: 'Pre-harvest demand' },
        7: { factor: 0.8, season: 'Post-harvest surplus' },
        10: { factor: 1.1, season: 'Storage premium' }
      },
      'Onion': {
        1: { factor: 1.2, season: 'Winter demand peak' },
        4: { factor: 0.9, season: 'New crop arrival' },
        7: { factor: 1.4, season: 'Monsoon shortage' },
        10: { factor: 1.1, season: 'Festival cooking' }
      }
    };
    
    const pattern = seasonalPatterns[commodity];
    if (!pattern) {
      return { factor: 1.0, season: 'No seasonal data', explanation: 'Seasonal patterns not available for this commodity' };
    }
    
    // Find closest month pattern
    const availableMonths = Object.keys(pattern).map(Number).sort();
    const closestMonth = availableMonths.reduce((prev, curr) => 
      Math.abs(curr - month) < Math.abs(prev - month) ? curr : prev
    );
    
    const seasonalData = pattern[closestMonth];
    
    return {
      factor: seasonalData.factor,
      season: seasonalData.season,
      explanation: `${commodity} prices typically ${seasonalData.factor > 1 ? 'increase' : 'decrease'} during ${seasonalData.season.toLowerCase()}`
    };
  }
}