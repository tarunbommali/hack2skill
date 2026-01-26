"use strict";
/**
 * Common types and enums used across the Multilingual Mandi AI Platform
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeGuards = void 0;
const constants_1 = require("../utils/constants");
/**
 * Runtime validation helpers
 */
exports.TypeGuards = {
    isLanguage: (value) => constants_1.SUPPORTED_LANGUAGES.includes(value),
    isIndianState: (value) => constants_1.INDIAN_STATES.includes(value),
    isCommodity: (value) => constants_1.COMMON_COMMODITIES.includes(value),
    isValidLocation: (location) => typeof location.state === 'string' &&
        typeof location.district === 'string' &&
        typeof location.nearestMandi === 'string' &&
        location.state.length > 0 &&
        location.district.length > 0 &&
        location.nearestMandi.length > 0,
    isConnectivityStatus: (value) => ['online', 'offline', 'limited'].includes(value),
    isValidPhoneNumber: (phone) => /^\+91[6-9]\d{9}$/.test(phone),
    isValidCommodityName: (name) => name.length >= 2 &&
        name.length <= 100 &&
        /^[a-zA-Z0-9\s\-\/]+$/.test(name)
};
//# sourceMappingURL=common.js.map