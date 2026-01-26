"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationError = void 0;
exports.validateSchema = validateSchema;
exports.validatePartialSchema = validatePartialSchema;
exports.isValidPhoneNumber = isValidPhoneNumber;
exports.isValidCommodityName = isValidCommodityName;
exports.isValidMarketName = isValidMarketName;
exports.sanitizeString = sanitizeString;
exports.validateLanguage = validateLanguage;
exports.validateIndianState = validateIndianState;
exports.validateCommodity = validateCommodity;
exports.validateLocation = validateLocation;
exports.validateConnectivityStatus = validateConnectivityStatus;
exports.validatePriceValue = validatePriceValue;
exports.validateQuantity = validateQuantity;
exports.createApiError = createApiError;
const zod_1 = require("zod");
const constants_1 = require("./constants");
/**
 * Validation utilities for the Multilingual Mandi AI Platform
 */
class ValidationError extends Error {
    constructor(message, field, code) {
        super(message);
        this.field = field;
        this.code = code;
        this.name = 'ValidationError';
    }
}
exports.ValidationError = ValidationError;
function validateSchema(schema, data) {
    try {
        return schema.parse(data);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            const firstError = error.errors[0];
            throw new ValidationError(firstError.message, firstError.path.join('.'), firstError.code);
        }
        throw error;
    }
}
function validatePartialSchema(schema, data) {
    try {
        // For Zod schemas, we need to use .partial() method if available
        if ('partial' in schema && typeof schema.partial === 'function') {
            return schema.partial().parse(data);
        }
        // Fallback for schemas that don't support partial
        return schema.parse(data);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            const firstError = error.errors[0];
            throw new ValidationError(firstError.message, firstError.path.join('.'), firstError.code);
        }
        throw error;
    }
}
/**
 * Enhanced validation functions for Indian market context
 */
function isValidPhoneNumber(phoneNumber) {
    const phoneRegex = /^\+91[6-9]\d{9}$/;
    return phoneRegex.test(phoneNumber);
}
function isValidCommodityName(commodity) {
    // Basic validation for commodity names (alphanumeric with spaces and hyphens)
    const commodityRegex = /^[a-zA-Z0-9\s\-]+$/;
    return commodityRegex.test(commodity) && commodity.length >= 2 && commodity.length <= 50;
}
function isValidMarketName(market) {
    // Basic validation for market names
    const marketRegex = /^[a-zA-Z0-9\s\-,]+$/;
    return marketRegex.test(market) && market.length >= 2 && market.length <= 100;
}
function sanitizeString(input) {
    // Remove potentially harmful characters and trim whitespace
    const sanitized = input.replace(/[<>\"'&]/g, '').trim();
    return sanitized;
}
/**
 * Type-safe validation functions with runtime checks
 */
function validateLanguage(value) {
    if (!constants_1.SUPPORTED_LANGUAGES.includes(value)) {
        throw new ValidationError(`Unsupported language: ${value}. Supported languages: ${constants_1.SUPPORTED_LANGUAGES.join(', ')}`, 'language', constants_1.ERROR_CODES.UNSUPPORTED_LANGUAGE);
    }
    return value;
}
function validateIndianState(value) {
    if (!constants_1.INDIAN_STATES.includes(value)) {
        throw new ValidationError(`Invalid Indian state: ${value}`, 'state', constants_1.ERROR_CODES.INVALID_LOCATION);
    }
    return value;
}
function validateCommodity(value) {
    if (!constants_1.COMMON_COMMODITIES.includes(value)) {
        throw new ValidationError(`Unknown commodity: ${value}. Use standard commodity names.`, 'commodity', constants_1.ERROR_CODES.INVALID_COMMODITY);
    }
    return value;
}
function validateLocation(location) {
    if (!location.state || !location.district || !location.nearestMandi) {
        throw new ValidationError('Location must include state, district, and nearestMandi', 'location', constants_1.ERROR_CODES.INVALID_LOCATION);
    }
    // Validate state is a known Indian state
    validateIndianState(location.state);
    // Validate coordinates if provided
    if (location.coordinates) {
        const { lat, lng } = location.coordinates;
        if (typeof lat !== 'number' || typeof lng !== 'number') {
            throw new ValidationError('Coordinates must be valid numbers', 'location.coordinates', constants_1.ERROR_CODES.INVALID_LOCATION);
        }
        // Basic bounds check for India
        if (lat < 6 || lat > 37 || lng < 68 || lng > 97) {
            throw new ValidationError('Coordinates must be within Indian geographical bounds', 'location.coordinates', constants_1.ERROR_CODES.INVALID_LOCATION);
        }
    }
    return {
        ...location,
        __validated: true,
        validatedAt: new Date()
    };
}
function validateConnectivityStatus(value) {
    const validStatuses = ['online', 'offline', 'limited'];
    if (!validStatuses.includes(value)) {
        throw new ValidationError(`Invalid connectivity status: ${value}`, 'connectivityStatus', constants_1.ERROR_CODES.NETWORK_TIMEOUT);
    }
    return value;
}
/**
 * Price validation functions for market data
 */
function validatePriceValue(price, commodity) {
    if (typeof price !== 'number' || price < 0) {
        throw new ValidationError('Price must be a positive number', 'price', constants_1.ERROR_CODES.INVALID_PRICE_DATA);
    }
    // Basic sanity check - prices shouldn't be extremely high
    const maxReasonablePrice = 100000; // ₹1 lakh per unit
    if (price > maxReasonablePrice) {
        throw new ValidationError(`Price ${price} seems unreasonably high for ${commodity}`, 'price', constants_1.ERROR_CODES.INVALID_PRICE_DATA);
    }
    return price;
}
function validateQuantity(quantity) {
    if (typeof quantity !== 'number' || quantity <= 0) {
        throw new ValidationError('Quantity must be a positive number', 'quantity', constants_1.ERROR_CODES.INVALID_PRICE_DATA);
    }
    return quantity;
}
/**
 * Create structured API errors
 */
function createApiError(code, message, details) {
    return {
        code,
        message,
        details
    };
}
//# sourceMappingURL=validation.js.map