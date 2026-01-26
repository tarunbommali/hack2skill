import { z } from 'zod';
import { 
  SUPPORTED_LANGUAGES, 
  INDIAN_STATES, 
  COMMON_COMMODITIES,
  ERROR_CODES 
} from './constants';
import type { 
  Language, 
  IndianState, 
  Commodity, 
  Location, 
  ValidatedLocation,
  SanitizedString,
  ConnectivityStatus,
  ApiError
} from '../types/common';

/**
 * Validation utilities for the Multilingual Mandi AI Platform
 */

export class ValidationError extends Error {
  constructor(
    message: string,
    public field: string,
    public code: string
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function validateSchema<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const firstError = error.errors[0];
      throw new ValidationError(
        firstError.message,
        firstError.path.join('.'),
        firstError.code
      );
    }
    throw error;
  }
}

export function validatePartialSchema<T>(schema: z.ZodType<T>, data: unknown): Partial<T> {
  try {
    // For Zod schemas, we need to use .partial() method if available
    if ('partial' in schema && typeof schema.partial === 'function') {
      return (schema as any).partial().parse(data);
    }
    // Fallback for schemas that don't support partial
    return schema.parse(data) as Partial<T>;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const firstError = error.errors[0];
      throw new ValidationError(
        firstError.message,
        firstError.path.join('.'),
        firstError.code
      );
    }
    throw error;
  }
}

/**
 * Enhanced validation functions for Indian market context
 */

export function isValidPhoneNumber(phoneNumber: string): boolean {
  const phoneRegex = /^\+91[6-9]\d{9}$/;
  return phoneRegex.test(phoneNumber);
}

export function isValidCommodityName(commodity: string): boolean {
  // Basic validation for commodity names (alphanumeric with spaces and hyphens)
  const commodityRegex = /^[a-zA-Z0-9\s\-]+$/;
  return commodityRegex.test(commodity) && commodity.length >= 2 && commodity.length <= 50;
}

export function isValidMarketName(market: string): boolean {
  // Basic validation for market names
  const marketRegex = /^[a-zA-Z0-9\s\-,]+$/;
  return marketRegex.test(market) && market.length >= 2 && market.length <= 100;
}

export function sanitizeString(input: string): SanitizedString {
  // Remove potentially harmful characters and trim whitespace
  const sanitized = input.replace(/[<>\"'&]/g, '').trim();
  return sanitized as SanitizedString;
}

/**
 * Type-safe validation functions with runtime checks
 */

export function validateLanguage(value: string): Language {
  if (!SUPPORTED_LANGUAGES.includes(value as Language)) {
    throw new ValidationError(
      `Unsupported language: ${value}. Supported languages: ${SUPPORTED_LANGUAGES.join(', ')}`,
      'language',
      ERROR_CODES.UNSUPPORTED_LANGUAGE
    );
  }
  return value as Language;
}

export function validateIndianState(value: string): IndianState {
  if (!INDIAN_STATES.includes(value as IndianState)) {
    throw new ValidationError(
      `Invalid Indian state: ${value}`,
      'state',
      ERROR_CODES.INVALID_LOCATION
    );
  }
  return value as IndianState;
}

export function validateCommodity(value: string): Commodity {
  if (!COMMON_COMMODITIES.includes(value as Commodity)) {
    throw new ValidationError(
      `Unknown commodity: ${value}. Use standard commodity names.`,
      'commodity',
      ERROR_CODES.INVALID_COMMODITY
    );
  }
  return value as Commodity;
}

export function validateLocation(location: Partial<Location>): ValidatedLocation {
  if (!location.state || !location.district || !location.nearestMandi) {
    throw new ValidationError(
      'Location must include state, district, and nearestMandi',
      'location',
      ERROR_CODES.INVALID_LOCATION
    );
  }

  // Validate state is a known Indian state
  validateIndianState(location.state);

  // Validate coordinates if provided
  if (location.coordinates) {
    const { lat, lng } = location.coordinates;
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      throw new ValidationError(
        'Coordinates must be valid numbers',
        'location.coordinates',
        ERROR_CODES.INVALID_LOCATION
      );
    }
    
    // Basic bounds check for India
    if (lat < 6 || lat > 37 || lng < 68 || lng > 97) {
      throw new ValidationError(
        'Coordinates must be within Indian geographical bounds',
        'location.coordinates',
        ERROR_CODES.INVALID_LOCATION
      );
    }
  }

  return {
    ...location as Location,
    __validated: true,
    validatedAt: new Date()
  };
}

export function validateConnectivityStatus(value: string): ConnectivityStatus {
  const validStatuses: ConnectivityStatus[] = ['online', 'offline', 'limited'];
  if (!validStatuses.includes(value as ConnectivityStatus)) {
    throw new ValidationError(
      `Invalid connectivity status: ${value}`,
      'connectivityStatus',
      ERROR_CODES.NETWORK_TIMEOUT
    );
  }
  return value as ConnectivityStatus;
}

/**
 * Price validation functions for market data
 */

export function validatePriceValue(price: number, commodity: string): number {
  if (typeof price !== 'number' || price < 0) {
    throw new ValidationError(
      'Price must be a positive number',
      'price',
      ERROR_CODES.INVALID_PRICE_DATA
    );
  }

  // Basic sanity check - prices shouldn't be extremely high
  const maxReasonablePrice = 100000; // ₹1 lakh per unit
  if (price > maxReasonablePrice) {
    throw new ValidationError(
      `Price ${price} seems unreasonably high for ${commodity}`,
      'price',
      ERROR_CODES.INVALID_PRICE_DATA
    );
  }

  return price;
}

export function validateQuantity(quantity: number): number {
  if (typeof quantity !== 'number' || quantity <= 0) {
    throw new ValidationError(
      'Quantity must be a positive number',
      'quantity',
      ERROR_CODES.INVALID_PRICE_DATA
    );
  }
  return quantity;
}

/**
 * Create structured API errors
 */

export function createApiError(
  code: string,
  message: string,
  details?: Record<string, unknown>
): ApiError {
  return {
    code,
    message,
    details
  };
}