/**
 * Common types and enums used across the Multilingual Mandi AI Platform
 */
import { SUPPORTED_LANGUAGES, INDIAN_STATES, COMMON_COMMODITIES } from '../utils/constants';
export type Language = typeof SUPPORTED_LANGUAGES[number];
export type IndianState = typeof INDIAN_STATES[number];
export type Commodity = typeof COMMON_COMMODITIES[number];
export type UserType = 'farmer' | 'vendor' | 'trader' | 'buyer';
export type PriceSource = 'enam' | 'state_api' | 'manual';
export type QualityGrade = 'A' | 'B' | 'C';
export type AlertCondition = 'above' | 'below';
export type DeliveryMethod = 'sms' | 'voice' | 'push';
export type NegotiationStatus = 'active' | 'completed' | 'abandoned';
export type ConnectivityStatus = 'online' | 'offline' | 'limited';
export type SanitizedString = string & {
    readonly __sanitized: true;
};
export type ValidatedData<T> = T & {
    readonly __validated: true;
};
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
export declare const TypeGuards: {
    readonly isLanguage: (value: string) => value is Language;
    readonly isIndianState: (value: string) => value is IndianState;
    readonly isCommodity: (value: string) => value is Commodity;
    readonly isValidLocation: (location: Partial<Location>) => location is Location;
    readonly isConnectivityStatus: (value: string) => value is ConnectivityStatus;
    readonly isValidPhoneNumber: (phone: string) => boolean;
    readonly isValidCommodityName: (name: string) => boolean;
};
//# sourceMappingURL=common.d.ts.map