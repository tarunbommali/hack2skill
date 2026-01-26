/**
 * Constants and configuration values for the Multilingual Mandi AI Platform
 */

export const SUPPORTED_LANGUAGES = [
  'telugu',
  'hindi', 
  'tamil',
  'marathi',
  'gujarati',
  'english'
] as const;

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
] as const;

export const COMMON_COMMODITIES = [
  'Rice',
  'Wheat',
  'Maize',
  'Bajra',
  'Jowar',
  'Barley',
  'Gram',
  'Tur/Arhar',
  'Moong',
  'Urad',
  'Masoor',
  'Groundnut',
  'Sunflower',
  'Soybean',
  'Sesamum',
  'Nigerseed',
  'Safflower',
  'Cotton',
  'Sugarcane',
  'Jute',
  'Onion',
  'Potato',
  'Tomato',
  'Chilli',
  'Turmeric',
  'Coriander',
  'Cumin',
  'Fenugreek',
  'Garlic',
  'Ginger'
] as const;

export const API_TIMEOUTS = {
  PRICE_QUERY: 5000, // 5 seconds
  VOICE_PROCESSING: 3000, // 3 seconds
  NEGOTIATION_COACHING: 10000, // 10 seconds
  DEFAULT: 30000 // 30 seconds
} as const;

export const CACHE_DURATIONS = {
  PRICE_DATA: 15 * 60 * 1000, // 15 minutes
  OFFLINE_DATA: 24 * 60 * 60 * 1000, // 24 hours
  USER_SESSION: 60 * 60 * 1000, // 1 hour
  REGIONAL_ANALYSIS: 30 * 60 * 1000 // 30 minutes
} as const;

export const PRICE_THRESHOLDS = {
  SIGNIFICANT_CHANGE: 0.15, // 15% change
  PROFITABLE_DIFFERENTIAL: 0.10, // 10% differential
  FAIR_VALUE_WARNING: 0.20 // 20% below market value
} as const;

export const PAGINATION = {
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
} as const;

/**
 * Security constants for input validation and sanitization
 */
export const SECURITY_LIMITS = {
  MAX_COMMODITY_NAME_LENGTH: 100,
  MAX_MARKET_NAME_LENGTH: 200,
  MAX_MESSAGE_LENGTH: 1000,
  MAX_PHONE_NUMBER_LENGTH: 15,
  MIN_PASSWORD_LENGTH: 8,
  MAX_RETRY_ATTEMPTS: 5,
  RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS_PER_WINDOW: 100
} as const;

/**
 * Error codes for structured error handling across services
 */
export const ERROR_CODES = {
  // API Integration Errors
  GOVERNMENT_API_UNAVAILABLE: 'GOVERNMENT_API_UNAVAILABLE',
  PRICE_DATA_STALE: 'PRICE_DATA_STALE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  
  // Voice Processing Errors
  SPEECH_RECOGNITION_FAILED: 'SPEECH_RECOGNITION_FAILED',
  UNSUPPORTED_LANGUAGE: 'UNSUPPORTED_LANGUAGE',
  AUDIO_QUALITY_POOR: 'AUDIO_QUALITY_POOR',
  
  // Validation Errors
  INVALID_LOCATION: 'INVALID_LOCATION',
  INVALID_COMMODITY: 'INVALID_COMMODITY',
  INVALID_PRICE_DATA: 'INVALID_PRICE_DATA',
  
  // Authentication Errors
  INVALID_OTP: 'INVALID_OTP',
  SESSION_EXPIRED: 'SESSION_EXPIRED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  
  // Connectivity Errors
  OFFLINE_MODE: 'OFFLINE_MODE',
  NETWORK_TIMEOUT: 'NETWORK_TIMEOUT',
  SYNC_FAILED: 'SYNC_FAILED',
  
  // Business Logic Errors
  NEGOTIATION_SESSION_EXPIRED: 'NEGOTIATION_SESSION_EXPIRED',
  PRICE_ALERT_LIMIT_EXCEEDED: 'PRICE_ALERT_LIMIT_EXCEEDED',
  INSUFFICIENT_DATA: 'INSUFFICIENT_DATA'
} as const;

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
export const LANGUAGE_CONFIG: Record<typeof SUPPORTED_LANGUAGES[number], LanguageConfig> = {
  telugu: {
    name: 'తెలుగు',
    region: 'Andhra Pradesh, Telangana',
    rtl: false,
    voiceSupported: true
  },
  hindi: {
    name: 'हिन्दी',
    region: 'North India',
    rtl: false,
    voiceSupported: true
  },
  tamil: {
    name: 'தமிழ்',
    region: 'Tamil Nadu',
    rtl: false,
    voiceSupported: true
  },
  marathi: {
    name: 'मराठी',
    region: 'Maharashtra',
    rtl: false,
    voiceSupported: true
  },
  gujarati: {
    name: 'ગુજરાતી',
    region: 'Gujarat',
    rtl: false,
    voiceSupported: true
  },
  english: {
    name: 'English',
    region: 'Pan-India',
    rtl: false,
    voiceSupported: true
  }
} as const;

/**
 * Connectivity thresholds for rural network conditions
 */
export const CONNECTIVITY_THRESHOLDS = {
  ONLINE_MIN_SPEED: 1000, // 1 Mbps in kbps
  LIMITED_MIN_SPEED: 100, // 100 kbps
  OFFLINE_TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 2000 // 2 seconds
} as const;

/**
 * Runtime validation helpers for constants
 */
export const ConstantValidators = {
  isValidErrorCode: (code: string): code is ErrorCode =>
    Object.values(ERROR_CODES).includes(code as ErrorCode),
  
  isLanguageSupported: (language: string): language is typeof SUPPORTED_LANGUAGES[number] =>
    SUPPORTED_LANGUAGES.includes(language as typeof SUPPORTED_LANGUAGES[number]),
  
  hasVoiceSupport: (language: string): boolean => {
    if (!ConstantValidators.isLanguageSupported(language)) return false;
    return LANGUAGE_CONFIG[language].voiceSupported;
  },
  
  isValidTimeout: (timeout: number): boolean =>
    timeout > 0 && timeout <= 60000, // Max 60 seconds
  
  isValidRetryCount: (count: number): boolean =>
    count >= 0 && count <= 10 // Max 10 retries
} as const;