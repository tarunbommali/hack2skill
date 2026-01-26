import { z } from 'zod';
import { Language, NegotiationStatus } from '../types/common';

/**
 * Negotiation data models for the Multilingual Mandi AI Platform
 * Validates: Requirements 4.1, 4.2, 4.4, 4.6
 */

export const NegotiationStrategySchema = z.object({
  strategyId: z.string().uuid('Invalid strategy ID format'),
  culturalContext: z.string().min(1, 'Cultural context is required'),
  openingOffer: z.number().positive('Opening offer must be positive'),
  minimumAcceptable: z.number().positive('Minimum acceptable must be positive'),
  maxCounterOffers: z.number().int().positive('Max counter offers must be positive integer'),
  tactics: z.array(z.string()).min(1, 'At least one tactic required'),
  phrases: z.record(z.string(), z.array(z.string())), // language -> phrases mapping
  riskAssessment: z.enum(['low', 'medium', 'high'])
});

export type NegotiationStrategy = z.infer<typeof NegotiationStrategySchema>;

export const NegotiationMessageSchema = z.object({
  messageId: z.string().uuid('Invalid message ID format'),
  timestamp: z.date(),
  speaker: z.enum(['user', 'buyer', 'system']),
  content: z.string().min(1, 'Message content is required'),
  language: z.enum(['telugu', 'hindi', 'tamil', 'marathi', 'gujarati', 'english']),
  messageType: z.enum(['offer', 'counter_offer', 'acceptance', 'rejection', 'advice', 'warning'])
});

export type NegotiationMessage = z.infer<typeof NegotiationMessageSchema>;

export const NegotiationSessionSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID format'),
  userId: z.string().uuid('Invalid user ID format'),
  commodity: z.string().min(1, 'Commodity is required'),
  quantity: z.number().positive('Quantity must be positive'),
  targetPrice: z.number().positive('Target price must be positive'),
  currentOffer: z.number().positive('Current offer must be positive'),
  strategy: NegotiationStrategySchema,
  culturalContext: z.string().min(1, 'Cultural context is required'),
  language: z.enum(['telugu', 'hindi', 'tamil', 'marathi', 'gujarati', 'english']),
  messages: z.array(NegotiationMessageSchema),
  status: z.enum(['active', 'completed', 'abandoned']),
  createdAt: z.date(),
  updatedAt: z.date()
});

export type NegotiationSession = z.infer<typeof NegotiationSessionSchema>;

export const CreateNegotiationSessionSchema = NegotiationSessionSchema.omit({
  sessionId: true,
  strategy: true,
  messages: true,
  status: true,
  createdAt: true,
  updatedAt: true
});

export type CreateNegotiationSession = z.infer<typeof CreateNegotiationSessionSchema>;