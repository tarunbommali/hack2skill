import { z } from 'zod';
import { PriceSource } from '../types/common';
/**
 * Price data models for the Multilingual Mandi AI Platform
 * Validates: Requirements 1.4, 2.2, 2.4
 */
export declare const PriceDataSchema: z.ZodObject<{
    priceId: z.ZodString;
    commodity: z.ZodEffects<z.ZodString, string, string>;
    variety: z.ZodString;
    market: z.ZodString;
    state: z.ZodEffects<z.ZodString, string, string>;
    district: z.ZodString;
    pricePerUnit: z.ZodNumber;
    unit: z.ZodString;
    date: z.ZodEffects<z.ZodDate, Date, Date>;
    source: z.ZodEnum<["enam", "state_api", "manual"]>;
    quality: z.ZodEnum<["A", "B", "C"]>;
    volume: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    state: string;
    district: string;
    date: Date;
    commodity: string;
    priceId: string;
    variety: string;
    market: string;
    pricePerUnit: number;
    unit: string;
    source: "enam" | "state_api" | "manual";
    quality: "A" | "B" | "C";
    volume: number;
}, {
    state: string;
    district: string;
    date: Date;
    commodity: string;
    priceId: string;
    variety: string;
    market: string;
    pricePerUnit: number;
    unit: string;
    source: "enam" | "state_api" | "manual";
    quality: "A" | "B" | "C";
    volume: number;
}>;
export type PriceData = z.infer<typeof PriceDataSchema>;
export declare const MarketComparisonSchema: z.ZodObject<{
    market: z.ZodString;
    distance: z.ZodNumber;
    transportCost: z.ZodNumber;
    pricePerUnit: z.ZodNumber;
    netProfit: z.ZodNumber;
    travelTime: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    market: string;
    pricePerUnit: number;
    distance: number;
    transportCost: number;
    netProfit: number;
    travelTime: number;
}, {
    market: string;
    pricePerUnit: number;
    distance: number;
    transportCost: number;
    netProfit: number;
    travelTime: number;
}>;
export type MarketComparison = z.infer<typeof MarketComparisonSchema>;
export declare const ArbitrageOpportunitySchema: z.ZodObject<{
    targetMarket: z.ZodString;
    commodity: z.ZodString;
    profitMargin: z.ZodNumber;
    profitPercentage: z.ZodNumber;
    recommendation: z.ZodString;
    riskLevel: z.ZodEnum<["low", "medium", "high"]>;
}, "strip", z.ZodTypeAny, {
    commodity: string;
    targetMarket: string;
    profitMargin: number;
    profitPercentage: number;
    recommendation: string;
    riskLevel: "low" | "medium" | "high";
}, {
    commodity: string;
    targetMarket: string;
    profitMargin: number;
    profitPercentage: number;
    recommendation: string;
    riskLevel: "low" | "medium" | "high";
}>;
export type ArbitrageOpportunity = z.infer<typeof ArbitrageOpportunitySchema>;
export declare const RegionalAnalysisSchema: z.ZodObject<{
    analysisId: z.ZodString;
    commodity: z.ZodString;
    baseMarket: z.ZodString;
    comparisons: z.ZodArray<z.ZodObject<{
        market: z.ZodString;
        distance: z.ZodNumber;
        transportCost: z.ZodNumber;
        pricePerUnit: z.ZodNumber;
        netProfit: z.ZodNumber;
        travelTime: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        market: string;
        pricePerUnit: number;
        distance: number;
        transportCost: number;
        netProfit: number;
        travelTime: number;
    }, {
        market: string;
        pricePerUnit: number;
        distance: number;
        transportCost: number;
        netProfit: number;
        travelTime: number;
    }>, "many">;
    recommendations: z.ZodArray<z.ZodObject<{
        targetMarket: z.ZodString;
        commodity: z.ZodString;
        profitMargin: z.ZodNumber;
        profitPercentage: z.ZodNumber;
        recommendation: z.ZodString;
        riskLevel: z.ZodEnum<["low", "medium", "high"]>;
    }, "strip", z.ZodTypeAny, {
        commodity: string;
        targetMarket: string;
        profitMargin: number;
        profitPercentage: number;
        recommendation: string;
        riskLevel: "low" | "medium" | "high";
    }, {
        commodity: string;
        targetMarket: string;
        profitMargin: number;
        profitPercentage: number;
        recommendation: string;
        riskLevel: "low" | "medium" | "high";
    }>, "many">;
    generatedAt: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    commodity: string;
    analysisId: string;
    baseMarket: string;
    comparisons: {
        market: string;
        pricePerUnit: number;
        distance: number;
        transportCost: number;
        netProfit: number;
        travelTime: number;
    }[];
    recommendations: {
        commodity: string;
        targetMarket: string;
        profitMargin: number;
        profitPercentage: number;
        recommendation: string;
        riskLevel: "low" | "medium" | "high";
    }[];
    generatedAt: Date;
}, {
    commodity: string;
    analysisId: string;
    baseMarket: string;
    comparisons: {
        market: string;
        pricePerUnit: number;
        distance: number;
        transportCost: number;
        netProfit: number;
        travelTime: number;
    }[];
    recommendations: {
        commodity: string;
        targetMarket: string;
        profitMargin: number;
        profitPercentage: number;
        recommendation: string;
        riskLevel: "low" | "medium" | "high";
    }[];
    generatedAt: Date;
}>;
export type RegionalAnalysis = z.infer<typeof RegionalAnalysisSchema>;
/**
 * Validation functions for price data integrity
 */
export declare const PriceValidators: {
    /**
     * Validates price data completeness and integrity
     */
    readonly validatePriceData: (data: unknown) => PriceData;
    /**
     * Validates regional analysis data
     */
    readonly validateRegionalAnalysis: (data: unknown) => RegionalAnalysis;
    /**
     * Checks if price data is fresh (within acceptable age)
     */
    readonly isPriceDataFresh: (priceData: PriceData, maxAgeHours?: number) => boolean;
    /**
     * Validates profit calculation logic
     */
    readonly validateProfitCalculation: (basePrice: number, targetPrice: number, transportCost: number) => {
        netProfit: number;
        profitPercentage: number;
        isValid: boolean;
    };
    /**
     * Checks if price differential indicates profitable opportunity
     */
    readonly isProfitableOpportunity: (comparison: MarketComparison, minProfitPercentage?: number) => boolean;
    /**
     * Validates market comparison data completeness
     */
    readonly validateMarketComparison: (data: unknown) => MarketComparison;
};
/**
 * Price data transformation utilities
 */
export declare const PriceTransformers: {
    /**
     * Normalizes price data from different government API formats
     */
    readonly normalizeGovernmentApiData: (rawData: any, source: PriceSource) => Partial<PriceData>;
    /**
     * Converts price data to display format with proper units
     */
    readonly formatPriceForDisplay: (priceData: PriceData, currency?: string) => string;
    /**
     * Calculates average price from multiple price data points
     */
    readonly calculateAveragePrice: (priceDataArray: PriceData[]) => number;
};
//# sourceMappingURL=price.d.ts.map