"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateNegotiationSessionSchema = exports.NegotiationSessionSchema = exports.NegotiationMessageSchema = exports.NegotiationStrategySchema = void 0;
const zod_1 = require("zod");
/**
 * Negotiation data models for the Multilingual Mandi AI Platform
 * Validates: Requirements 4.1, 4.2, 4.4, 4.6
 */
exports.NegotiationStrategySchema = zod_1.z.object({
    strategyId: zod_1.z.string().uuid('Invalid strategy ID format'),
    culturalContext: zod_1.z.string().min(1, 'Cultural context is required'),
    openingOffer: zod_1.z.number().positive('Opening offer must be positive'),
    minimumAcceptable: zod_1.z.number().positive('Minimum acceptable must be positive'),
    maxCounterOffers: zod_1.z.number().int().positive('Max counter offers must be positive integer'),
    tactics: zod_1.z.array(zod_1.z.string()).min(1, 'At least one tactic required'),
    phrases: zod_1.z.record(zod_1.z.string(), zod_1.z.array(zod_1.z.string())), // language -> phrases mapping
    riskAssessment: zod_1.z.enum(['low', 'medium', 'high'])
});
exports.NegotiationMessageSchema = zod_1.z.object({
    messageId: zod_1.z.string().uuid('Invalid message ID format'),
    timestamp: zod_1.z.date(),
    speaker: zod_1.z.enum(['user', 'buyer', 'system']),
    content: zod_1.z.string().min(1, 'Message content is required'),
    language: zod_1.z.enum(['telugu', 'hindi', 'tamil', 'marathi', 'gujarati', 'english']),
    messageType: zod_1.z.enum(['offer', 'counter_offer', 'acceptance', 'rejection', 'advice', 'warning'])
});
exports.NegotiationSessionSchema = zod_1.z.object({
    sessionId: zod_1.z.string().uuid('Invalid session ID format'),
    userId: zod_1.z.string().uuid('Invalid user ID format'),
    commodity: zod_1.z.string().min(1, 'Commodity is required'),
    quantity: zod_1.z.number().positive('Quantity must be positive'),
    targetPrice: zod_1.z.number().positive('Target price must be positive'),
    currentOffer: zod_1.z.number().positive('Current offer must be positive'),
    strategy: exports.NegotiationStrategySchema,
    culturalContext: zod_1.z.string().min(1, 'Cultural context is required'),
    language: zod_1.z.enum(['telugu', 'hindi', 'tamil', 'marathi', 'gujarati', 'english']),
    messages: zod_1.z.array(exports.NegotiationMessageSchema),
    status: zod_1.z.enum(['active', 'completed', 'abandoned']),
    createdAt: zod_1.z.date(),
    updatedAt: zod_1.z.date()
});
exports.CreateNegotiationSessionSchema = exports.NegotiationSessionSchema.omit({
    sessionId: true,
    strategy: true,
    messages: true,
    status: true,
    createdAt: true,
    updatedAt: true
});
//# sourceMappingURL=negotiation.js.map