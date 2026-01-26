/**
 * Constants and configuration values for the Multilingual Mandi AI Platform
 */
export declare const SUPPORTED_LANGUAGES: readonly ["telugu", "hindi", "tamil", "marathi", "gujarati", "english"];
export declare const INDIAN_STATES: readonly ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];
export declare const COMMON_COMMODITIES: readonly ["Rice", "Wheat", "Maize", "Bajra", "Jowar", "Barley", "Gram", "Tur/Arhar", "Moong", "Urad", "Masoor", "Groundnut", "Sunflower", "Soybean", "Sesamum", "Nigerseed", "Safflower", "Cotton", "Sugarcane", "Jute", "Onion", "Potato", "Tomato", "Chilli", "Turmeric", "Coriander", "Cumin", "Fenugreek", "Garlic", "Ginger"];
export declare const API_TIMEOUTS: {
    readonly PRICE_QUERY: 5000;
    readonly VOICE_PROCESSING: 3000;
    readonly NEGOTIATION_COACHING: 10000;
    readonly DEFAULT: 30000;
};
export declare const CACHE_DURATIONS: {
    readonly PRICE_DATA: number;
    readonly OFFLINE_DATA: number;
    readonly USER_SESSION: number;
    readonly REGIONAL_ANALYSIS: number;
};
export declare const PRICE_THRESHOLDS: {
    readonly SIGNIFICANT_CHANGE: 0.15;
    readonly PROFITABLE_DIFFERENTIAL: 0.1;
    readonly FAIR_VALUE_WARNING: 0.2;
};
export declare const PAGINATION: {
    readonly DEFAULT_LIMIT: 20;
    readonly MAX_LIMIT: 100;
};
/**
 * Security constants for input validation and sanitization
 */
export declare const SECURITY_LIMITS: {
    readonly MAX_COMMODITY_NAME_LENGTH: 100;
    readonly MAX_MARKET_NAME_LENGTH: 200;
    readonly MAX_MESSAGE_LENGTH: 1000;
    readonly MAX_PHONE_NUMBER_LENGTH: 15;
    readonly MIN_PASSWORD_LENGTH: 8;
    readonly MAX_RETRY_ATTEMPTS: 5;
    readonly RATE_LIMIT_WINDOW: number;
    readonly MAX_REQUESTS_PER_WINDOW: 100;
};
/**
 * Error codes for structured error handling across services
 */
export declare const ERROR_CODES: {
    readonly GOVERNMENT_API_UNAVAILABLE: "GOVERNMENT_API_UNAVAILABLE";
    readonly PRICE_DATA_STALE: "PRICE_DATA_STALE";
    readonly RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED";
    readonly SPEECH_RECOGNITION_FAILED: "SPEECH_RECOGNITION_FAILED";
    readonly UNSUPPORTED_LANGUAGE: "UNSUPPORTED_LANGUAGE";
    readonly AUDIO_QUALITY_POOR: "AUDIO_QUALITY_POOR";
    readonly INVALID_LOCATION: "INVALID_LOCATION";
    readonly INVALID_COMMODITY: "INVALID_COMMODITY";
    readonly INVALID_PRICE_DATA: "INVALID_PRICE_DATA";
    readonly INVALID_OTP: "INVALID_OTP";
    readonly SESSION_EXPIRED: "SESSION_EXPIRED";
    readonly UNAUTHORIZED: "UNAUTHORIZED";
    readonly OFFLINE_MODE: "OFFLINE_MODE";
    readonly NETWORK_TIMEOUT: "NETWORK_TIMEOUT";
    readonly SYNC_FAILED: "SYNC_FAILED";
    readonly NEGOTIATION_SESSION_EXPIRED: "NEGOTIATION_SESSION_EXPIRED";
    readonly PRICE_ALERT_LIMIT_EXCEEDED: "PRICE_ALERT_LIMIT_EXCEEDED";
    readonly INSUFFICIENT_DATA: "INSUFFICIENT_DATA";
};
/**
 * Type for error codes to ensure type safety
 */
export type ErrorCode = typeof ERROR_CODES[keyof typeof ERROR_CODES];
/**
 * Language configuration interface for type safety
 */
export interface LanguageConfig {
    readonly name: string;
    readonly region: string;
    readonly rtl: boolean;
    readonly voiceSupported: boolean;
}
/**
 * Language-specific configuration for rural Indian markets
 */
export declare const LANGUAGE_CONFIG: Record<typeof SUPPORTED_LANGUAGES[number], LanguageConfig>;
/**
 * Connectivity thresholds for rural network conditions
 */
export declare const CONNECTIVITY_THRESHOLDS: {
    readonly ONLINE_MIN_SPEED: 1000;
    readonly LIMITED_MIN_SPEED: 100;
    readonly OFFLINE_TIMEOUT: 10000;
    readonly RETRY_ATTEMPTS: 3;
    readonly RETRY_DELAY: 2000;
};
/**
 * Runtime validation helpers for constants
 */
export declare const ConstantValidators: {
    readonly isValidErrorCode: (code: string) => code is ErrorCode;
    readonly isLanguageSupported: (language: string) => language is (typeof SUPPORTED_LANGUAGES)[number];
    readonly hasVoiceSupport: (language: string) => boolean;
    readonly isValidTimeout: (timeout: number) => boolean;
    readonly isValidRetryCount: (count: number) => boolean;
};
//# sourceMappingURL=constants.d.ts.map