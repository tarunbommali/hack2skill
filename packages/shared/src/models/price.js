"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PriceTransformers = exports.PriceValidators = exports.RegionalAnalysisSchema = exports.ArbitrageOpportunitySchema = exports.MarketComparisonSchema = exports.PriceDataSchema = void 0;
const zod_1 = require("zod");
const constants_js_1 = require("../utils/constants.js");
/**
 * Price data models for the Multilingual Mandi AI Platform
 * Validates: Requirements 1.4, 2.2, 2.4
 */
exports.PriceDataSchema = zod_1.z.object({
    priceId: zod_1.z.string().uuid('Invalid price ID format'),
    commodity: zod_1.z.string()
        .min(1, 'Commodity name is required')
        .max(constants_js_1.SECURITY_LIMITS.MAX_COMMODITY_NAME_LENGTH, 'Commodity name too long')
        .refine((name) => /^[a-zA-Z0-9\s\-\/]+$/.test(name), 'Invalid commodity name format'),
    variety: zod_1.z.string().min(1, 'Variety is required').max(100, 'Variety name too long'),
    market: zod_1.z.string()
        .min(1, 'Market name is required')
        .max(constants_js_1.SECURITY_LIMITS.MAX_MARKET_NAME_LENGTH, 'Market name too long'),
    state: zod_1.z.string().min(1, 'State is required').refine((state) => constants_js_1.INDIAN_STATES.includes(state), 'Invalid Indian state'),
    district: zod_1.z.string().min(1, 'District is required').max(100, 'District name too long'),
    pricePerUnit: zod_1.z.number().positive('Price must be positive').max(1000000, 'Price too high'),
    unit: zod_1.z.string().min(1, 'Unit is required').max(20, 'Unit name too long'),
    date: zod_1.z.date().refine((date) => date <= new Date(), 'Date cannot be in the future'),
    source: zod_1.z.enum(['enam', 'state_api', 'manual']),
    quality: zod_1.z.enum(['A', 'B', 'C']),
    volume: zod_1.z.number().nonnegative('Volume cannot be negative').max(1000000, 'Volume too high')
});
exports.MarketComparisonSchema = zod_1.z.object({
    market: zod_1.z.string().min(1, 'Market name is required'),
    distance: zod_1.z.number().nonnegative('Distance cannot be negative'),
    transportCost: zod_1.z.number().nonnegative('Transport cost cannot be negative'),
    pricePerUnit: zod_1.z.number().positive('Price must be positive'),
    netProfit: zod_1.z.number(), // Can be negative
    travelTime: zod_1.z.number().nonnegative('Travel time cannot be negative')
});
exports.ArbitrageOpportunitySchema = zod_1.z.object({
    targetMarket: zod_1.z.string().min(1, 'Target market is required'),
    commodity: zod_1.z.string().min(1, 'Commodity is required'),
    profitMargin: zod_1.z.number().positive('Profit margin must be positive'),
    profitPercentage: zod_1.z.number().positive('Profit percentage must be positive'),
    recommendation: zod_1.z.string().min(1, 'Recommendation is required'),
    riskLevel: zod_1.z.enum(['low', 'medium', 'high'])
});
exports.RegionalAnalysisSchema = zod_1.z.object({
    analysisId: zod_1.z.string().uuid('Invalid analysis ID format'),
    commodity: zod_1.z.string().min(1, 'Commodity is required'),
    baseMarket: zod_1.z.string().min(1, 'Base market is required'),
    comparisons: zod_1.z.array(exports.MarketComparisonSchema).min(1, 'At least one comparison required'),
    recommendations: zod_1.z.array(exports.ArbitrageOpportunitySchema),
    generatedAt: zod_1.z.date()
});
/**
 * Validation functions for price data integrity
 */
exports.PriceValidators = {
    /**
     * Validates price data completeness and integrity
     */
    validatePriceData: (data) => {
        return exports.PriceDataSchema.parse(data);
    },
    /**
     * Validates regional analysis data
     */
    validateRegionalAnalysis: (data) => {
        return exports.RegionalAnalysisSchema.parse(data);
    },
    /**
     * Checks if price data is fresh (within acceptable age)
     */
    isPriceDataFresh: (priceData, maxAgeHours = 24) => {
        const ageMs = Date.now() - priceData.date.getTime();
        const maxAgeMs = maxAgeHours * 60 * 60 * 1000;
        return ageMs <= maxAgeMs;
    },
    /**
     * Validates profit calculation logic
     */
    validateProfitCalculation: (basePrice, targetPrice, transportCost) => {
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
    isProfitableOpportunity: (comparison, minProfitPercentage = 10) => {
        const profitPercentage = (comparison.netProfit / comparison.pricePerUnit) * 100;
        return profitPercentage >= minProfitPercentage;
    },
    /**
     * Validates market comparison data completeness
     */
    validateMarketComparison: (data) => {
        return exports.MarketComparisonSchema.parse(data);
    }
};
/**
 * Price data transformation utilities
 */
exports.PriceTransformers = {
    /**
     * Normalizes price data from different government API formats
     */
    normalizeGovernmentApiData: (rawData, source) => {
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
    formatPriceForDisplay: (priceData, currency = '₹') => {
        return `${currency}${priceData.pricePerUnit.toLocaleString('en-IN')}/${priceData.unit}`;
    },
    /**
     * Calculates average price from multiple price data points
     */
    calculateAveragePrice: (priceDataArray) => {
        if (priceDataArray.length === 0)
            return 0;
        const total = priceDataArray.reduce((sum, data) => sum + data.pricePerUnit, 0);
        return total / priceDataArray.length;
    }
};
//# sourceMappingURL=price.js.map