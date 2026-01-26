import { z } from 'zod';
import type { Language, IndianState, Commodity, Location, ValidatedLocation, SanitizedString, ConnectivityStatus, ApiError } from '../types/common';
/**
 * Validation utilities for the Multilingual Mandi AI Platform
 */
export declare class ValidationError extends Error {
    field: string;
    code: string;
    constructor(message: string, field: string, code: string);
}
export declare function validateSchema<T>(schema: z.ZodSchema<T>, data: unknown): T;
export declare function validatePartialSchema<T>(schema: z.ZodType<T>, data: unknown): Partial<T>;
/**
 * Enhanced validation functions for Indian market context
 */
export declare function isValidPhoneNumber(phoneNumber: string): boolean;
export declare function isValidCommodityName(commodity: string): boolean;
export declare function isValidMarketName(market: string): boolean;
export declare function sanitizeString(input: string): SanitizedString;
/**
 * Type-safe validation functions with runtime checks
 */
export declare function validateLanguage(value: string): Language;
export declare function validateIndianState(value: string): IndianState;
export declare function validateCommodity(value: string): Commodity;
export declare function validateLocation(location: Partial<Location>): ValidatedLocation;
export declare function validateConnectivityStatus(value: string): ConnectivityStatus;
/**
 * Price validation functions for market data
 */
export declare function validatePriceValue(price: number, commodity: string): number;
export declare function validateQuantity(quantity: number): number;
/**
 * Create structured API errors
 */
export declare function createApiError(code: string, message: string, details?: Record<string, unknown>): ApiError;
//# sourceMappingURL=validation.d.ts.map