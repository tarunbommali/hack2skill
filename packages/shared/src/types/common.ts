/**
 * Common types and enums used across the Multilingual Mandi AI Platform
 */

import { SUPPORTED_LANGUAGES, INDIAN_STATES, COMMON_COMMODITIES } from '../utils/constants';

// Language types with runtime validation support
export type Language = typeof SUPPORTED_LANGUAGES[number];
export type IndianState = typeof INDIAN_STATES[number];
export type Commodity = typeof COMMON_COMMODITIES[number];

// User and system types
export type UserType = 'farmer' | 'vendor' | 'trader' | 'buyer';
export type PriceSource = 'enam' | 'state_api' | 'manual';
export type QualityGrade = 'A' | 'B' | 'C';
export type AlertCondition = 'above' | 'below';
export type DeliveryMethod = 'sms' | 'voice' | 'push';
export type NegotiationStatus = 'active' | 'completed' | 'abandoned';
export type ConnectivityStatus = 'online' | 'offline' | 'limited';

// Validation and security types
export type SanitizedString = string & { readonly __sanitized: true };
export type ValidatedData<T> = T & { readonly __validated: true };

/**
 * Structured error information for API responses
 * @example
 * ```typescript
 * const error: ApiError = {
 *   code: 'PRICE_DATA_UNAVAILABLE',
 *   message: 'Government API temporarily unavailable',
 *   details: { retryAfter: 300, fallbackUsed: true }
 * };
 * ```
 */
export interface ApiError {
  /** Error code for programmatic handling */
  code: string;
  /** Human-readable error message */
  message: string;
  /** Additional error context and debugging information */
  details?: Record<string, unknown>;
}

/**
 * Location information with validation support for Indian markets
 * @example
 * ```typescript
 * const location: Location = {
 *   state: 'Maharashtra',
 *   district: 'Pune',
 *   nearestMandi: 'Pune APMC',
 *   coordinates: { lat: 18.5204, lng: 73.8567 }
 * };
 * ```
 */
export interface Location {
  /** Indian state name (should match IndianState type) */
  state: string;
  /** District within the state */
  district: string;
  /** Nearest mandi/market name */
  nearestMandi: string;
  /** Optional GPS coordinates for distance calculations */
  coordinates?: {
    lat: number;
    lng: number;
  };
}

/**
 * Validated location with confirmed data integrity
 */
export interface ValidatedLocation extends Location {
  readonly __validated: true;
  /** Validation timestamp */
  validatedAt: Date;
}

/**
 * Standard API response wrapper with offline support
 * @template T The type of data being returned
 * @example
 * ```typescript
 * const response: ApiResponse<PriceData[]> = {
 *   success: true,
 *   data: priceArray,
 *   timestamp: new Date(),
 *   fromCache: false,
 *   connectivityStatus: 'online'
 * };
 * ```
 */
export interface ApiResponse<T> {
  /** Whether the request was successful */
  success: boolean;
  /** Response data (present when success is true) */
  data?: T;
  /** Error information (present when success is false) */
  error?: ApiError;
  /** Response generation timestamp */
  timestamp: Date;
  /** Whether data came from cache (important for offline scenarios) */
  fromCache?: boolean;
  /** Age of cached data in minutes (only when fromCache is true) */
  dataAge?: number;
  /** Current connectivity status */
  connectivityStatus?: ConnectivityStatus;
}

/**
 * Paginated response wrapper for large datasets
 * @template T The type of items being paginated
 * @example
 * ```typescript
 * const response: PaginatedResponse<PriceData> = {
 *   items: priceDataArray,
 *   total: 150,
 *   page: 1,
 *   limit: 20,
 *   hasNext: true,
 *   hasPrev: false
 * };
 * ```
 */
export interface PaginatedResponse<T> {
  /** Array of items for current page */
  readonly items: readonly T[];
  /** Total number of items across all pages */
  readonly total: number;
  /** Current page number (1-based) */
  readonly page: number;
  /** Number of items per page */
  readonly limit: number;
  /** Whether there are more pages after this one */
  readonly hasNext: boolean;
  /** Whether there are pages before this one */
  readonly hasPrev: boolean;
}

/**
 * Offline data wrapper with freshness indicators
 * @template T The type of cached data
 */
export interface OfflineData<T> {
  /** The cached data */
  data: T;
  /** When the data was originally fetched */
  cachedAt: Date;
  /** When the data expires and should be refreshed */
  expiresAt: Date;
  /** Whether this data is stale but still usable */
  isStale: boolean;
  /** Source of the original data */
  source: PriceSource;
}

/**
 * Runtime validation helpers
 */
export const TypeGuards = {
  isLanguage: (value: string): value is Language => 
    SUPPORTED_LANGUAGES.includes(value as Language),
  
  isIndianState: (value: string): value is IndianState =>
    INDIAN_STATES.includes(value as IndianState),
  
  isCommodity: (value: string): value is Commodity =>
    COMMON_COMMODITIES.includes(value as Commodity),
  
  isValidLocation: (location: Partial<Location>): location is Location =>
    typeof location.state === 'string' &&
    typeof location.district === 'string' &&
    typeof location.nearestMandi === 'string' &&
    location.state.length > 0 &&
    location.district.length > 0 &&
    location.nearestMandi.length > 0,
  
  isConnectivityStatus: (value: string): value is ConnectivityStatus =>
    ['online', 'offline', 'limited'].includes(value),
  
  isValidPhoneNumber: (phone: string): boolean =>
    /^\+91[6-9]\d{9}$/.test(phone),
  
  isValidCommodityName: (name: string): boolean =>
    name.length >= 2 && 
    name.length <= 100 && 
    /^[a-zA-Z0-9\s\-\/]+$/.test(name)
} as const;