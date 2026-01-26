"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateUserProfileSchema = exports.CreateUserProfileSchema = exports.UserProfileSchema = exports.LocationSchema = void 0;
const zod_1 = require("zod");
/**
 * User Profile data model for the Multilingual Mandi AI Platform
 * Validates: Requirements 7.2, 7.4
 */
exports.LocationSchema = zod_1.z.object({
    state: zod_1.z.string().min(1, 'State is required'),
    district: zod_1.z.string().min(1, 'District is required'),
    nearestMandi: zod_1.z.string().min(1, 'Nearest mandi is required')
});
exports.UserProfileSchema = zod_1.z.object({
    userId: zod_1.z.string().uuid('Invalid user ID format'),
    phoneNumber: zod_1.z.string().regex(/^\+91[6-9]\d{9}$/, 'Invalid Indian phone number'),
    preferredLanguage: zod_1.z.enum(['telugu', 'hindi', 'tamil', 'marathi', 'gujarati', 'english']),
    location: exports.LocationSchema,
    primaryCommodities: zod_1.z.array(zod_1.z.string()).min(1, 'At least one commodity required'),
    userType: zod_1.z.enum(['farmer', 'vendor', 'trader', 'buyer']),
    createdAt: zod_1.z.date(),
    lastActive: zod_1.z.date()
});
exports.CreateUserProfileSchema = exports.UserProfileSchema.omit({
    userId: true,
    createdAt: true,
    lastActive: true
});
exports.UpdateUserProfileSchema = exports.UserProfileSchema.partial().omit({
    userId: true,
    createdAt: true
});
//# sourceMappingURL=user.js.map