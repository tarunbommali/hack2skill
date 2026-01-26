import { z } from 'zod';
import { PriceSource, QualityGrade } from '../types/common';
import { COMMON_COMMODITIES, INDIAN_STATES, SECURITY_LIMITS } from '../utils/constants';
import { sanitizeString, validatePriceValue, validateQuantity } from '../utils/validation';

/**
 * Price data models for the Multilingual Mandi AI Platform
 * Validates: Requirements 1.4, 2.2, 2.4
 */

export const PriceDataSchema = z.object({
  priceId: z.string().uuid('Invalid price ID format'),
  commodity: z.string()
    .min(1, 'Commodity name is required')
    .max(SECURITY_LIMITS.MAX_COMMODITY_NAME_LENGTH, 'Commodity name too long')
    .refine((name: string) => /^[a-zA-Z0-9\s\-\/]+$/.test(name), 'Invalid commodity name format'),
  variety: z.string().min(1, 'Variety is required').max(100, 'Variety name too long'),
  market: z.string()
    .min(1, 'Market name is required')
    .max(SECURITY_LIMITS.MAX_MARKET_NAME_LENGTH, 'Market name too long'),
  state: z.string().min(1, 'State is required').refine(
    (state: string) => INDIAN_STATES.includes(state as any), 
    'Invalid Indian state'
  ),
  district: z.string().min(1, 'District is required').max(100, 'District name too long'),
  pricePerUnit: z.number().positive('Price must be positive').max(1000000, 'Price too high'),
  unit: z.string().min(1, 'Unit is required').max(20, 'Unit name too long'),
  date: z.date().refine((date: Date) => date <= new Date(), 'Date cannot be in the future'),
  source: z.enum(['enam', 'state_api', 'manual']),
  quality: z.enum(['A', 'B', 'C']),
  volume: z.number().nonnegative('Volume cannot be negative').max(1000000, 'Volume too high')
});

export type PriceData = z.infer<typeof PriceDataSchema>;

export const MarketComparisonSchema = z.object({
  market: z.string().min(1, 'Market name is required'),
  distance: z.number().nonnegative('Distance cannot be negative'),
  transportCost: z.number().nonnegative('Transport cost cannot be negative'),
  pricePerUnit: z.number().positive('Price must be positive'),
  netProfit: z.number(), // Can be negative
  travelTime: z.number().nonnegative('Travel time cannot be negative')
});

export type MarketComparison = z.infer<typeof MarketComparisonSchema>;

export const ArbitrageOpportunitySchema = z.object({
  targetMarket: z.string().min(1, 'Target market is required'),
  commodity: z.string().min(1, 'Commodity is required'),
  profitMargin: z.number().positive('Profit margin must be positive'),
  profitPercentage: z.number().positive('Profit percentage must be positive'),
  recommendation: z.string().min(1, 'Recommendation is required'),
  riskLevel: z.enum(['low', 'medium', 'high'])
});

export type ArbitrageOpportunity = z.infer<typeof ArbitrageOpportunitySchema>;

export const RegionalAnalysisSchema = z.object({
  analysisId: z.string().uuid('Invalid analysis ID format'),
  commodity: z.string().min(1, 'Commodity is required'),
  baseMarket: z.string().min(1, 'Base market is required'),
  comparisons: z.array(MarketComparisonSchema).min(1, 'At least one comparison required'),
  recommendations: z.array(ArbitrageOpportunitySchema),
  generatedAt: z.date()
});

export type RegionalAnalysis = z.infer<typeof RegionalAnalysisSchema>;

/**
 * Validation functions for price data integrity
 */
export const PriceValidators = {
  /**
   * Validates price data completeness and integrity
   */
  validatePriceData: (data: unknown): PriceData => {
    return PriceDataSchema.parse(data);
  },

  /**
   * Validates regional analysis data
   */
  validateRegionalAnalysis: (data: unknown): RegionalAnalysis => {
    return RegionalAnalysisSchema.parse(data);
  },

  /**
   * Checks if price data is fresh (within acceptable age)
   */
  isPriceDataFresh: (priceData: PriceData, maxAgeHours: number = 24): boolean => {
    const ageMs = Date.now() - priceData.date.getTime();
    const maxAgeMs = maxAgeHours * 60 * 60 * 1000;
    return ageMs <= maxAgeMs;
  },

  /**
   * Validates profit calculation logic
   */
  validateProfitCalculation: (
    basePrice: number,
    targetPrice: number,
    transportCost: number
  ): { netProfit: number; profitPercentage: number; isValid: boolean } => {
    if (basePrice <= 0 || targetPrice <= 0 || transportCost < 0) {
      return { netProfit: 0, profitPercentage: 0, isValid: false };
    }

    const netProfit = targetPrice - basePrice - transportCost;
    const profitPercentage = (netProfit / basePrice) * 100;
    
    return {
      netProfit,
      profitPercentage,
      isValid: true
    };
  },

  /**
   * Checks if price differential indicates profitable opportunity
   */
  isProfitableOpportunity: (
    comparison: MarketComparison,
    minProfitPercentage: number = 10
  ): boolean => {
    const profitPercentage = (comparison.netProfit / comparison.pricePerUnit) * 100;
    return profitPercentage >= minProfitPercentage;
  },

  /**
   * Validates market comparison data completeness
   */
  validateMarketComparison: (data: unknown): MarketComparison => {
    return MarketComparisonSchema.parse(data);
  }
} as const;

/**
 * Price data transformation utilities
 */
export const PriceTransformers = {
  /**
   * Normalizes price data from different government API formats
   */
  normalizeGovernmentApiData: (rawData: any, source: PriceSource): Partial<PriceData> => {
    // Basic normalization - can be extended for specific API formats
    return {
      commodity: rawData.commodity || rawData.crop_name || '',
      variety: rawData.variety || rawData.crop_variety || 'Standard',
      market: rawData.market || rawData.mandi_name || '',
      state: rawData.state || '',
      district: rawData.district || '',
      pricePerUnit: parseFloat(rawData.price || rawData.modal_price || '0'),
      unit: rawData.unit || 'Quintal',
      date: new Date(rawData.date || rawData.arrival_date || Date.now()),
      source,
      quality: rawData.quality || 'B',
      volume: parseFloat(rawData.volume || rawData.arrivals || '0')
    };
  },

  /**
   * Converts price data to display format with proper units
   */
  formatPriceForDisplay: (priceData: PriceData, currency: string = '₹'): string => {
    return `${currency}${priceData.pricePerUnit.toLocaleString('en-IN')}/${priceData.unit}`;
  },

  /**
   * Calculates average price from multiple price data points
   */
  calculateAveragePrice: (priceDataArray: PriceData[]): number => {
    if (priceDataArray.length === 0) return 0;
    
    const total = priceDataArray.reduce((sum, data) => sum + data.pricePerUnit, 0);
    return total / priceDataArray.length;
  }
} as const;