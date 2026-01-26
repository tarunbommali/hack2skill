"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationSchema = exports.TrendAlertSchema = exports.CreatePriceAlertSchema = exports.PriceAlertSchema = void 0;
const zod_1 = require("zod");
/**
 * Alert data models for the Multilingual Mandi AI Platform
 * Validates: Requirements 8.1, 8.5
 */
exports.PriceAlertSchema = zod_1.z.object({
    alertId: zod_1.z.string().uuid('Invalid alert ID format'),
    userId: zod_1.z.string().uuid('Invalid user ID format'),
    commodity: zod_1.z.string().min(1, 'Commodity is required'),
    targetPrice: zod_1.z.number().positive('Target price must be positive'),
    condition: zod_1.z.enum(['above', 'below']),
    markets: zod_1.z.array(zod_1.z.string()).min(1, 'At least one market required'),
    isActive: zod_1.z.boolean(),
    deliveryMethods: zod_1.z.array(zod_1.z.enum(['sms', 'voice', 'push'])).min(1, 'At least one delivery method required'),
    language: zod_1.z.enum(['telugu', 'hindi', 'tamil', 'marathi', 'gujarati', 'english']),
    createdAt: zod_1.z.date(),
    lastTriggered: zod_1.z.date().optional()
});
exports.CreatePriceAlertSchema = exports.PriceAlertSchema.omit({
    alertId: true,
    createdAt: true,
    lastTriggered: true
});
exports.TrendAlertSchema = zod_1.z.object({
    alertId: zod_1.z.string().uuid('Invalid alert ID format'),
    commodity: zod_1.z.string().min(1, 'Commodity is required'),
    market: zod_1.z.string().min(1, 'Market is required'),
    priceChange: zod_1.z.number(), // Can be negative
    percentageChange: zod_1.z.number(), // Can be negative
    timeframe: zod_1.z.string().min(1, 'Timeframe is required'),
    significance: zod_1.z.enum(['minor', 'moderate', 'major']),
    affectedUsers: zod_1.z.array(zod_1.z.string().uuid()),
    generatedAt: zod_1.z.date()
});
exports.NotificationSchema = zod_1.z.object({
    notificationId: zod_1.z.string().uuid('Invalid notification ID format'),
    userId: zod_1.z.string().uuid('Invalid user ID format'),
    type: zod_1.z.enum(['price_alert', 'trend_alert', 'system_message']),
    title: zod_1.z.string().min(1, 'Title is required'),
    message: zod_1.z.string().min(1, 'Message is required'),
    language: zod_1.z.enum(['telugu', 'hindi', 'tamil', 'marathi', 'gujarati', 'english']),
    deliveryMethod: zod_1.z.enum(['sms', 'voice', 'push']),
    status: zod_1.z.enum(['pending', 'sent', 'delivered', 'failed']),
    createdAt: zod_1.z.date(),
    sentAt: zod_1.z.date().optional(),
    deliveredAt: zod_1.z.date().optional()
});
//# sourceMappingURL=alert.js.map