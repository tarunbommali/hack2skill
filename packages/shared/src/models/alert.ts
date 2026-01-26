import { z } from 'zod';
import { Language, AlertCondition, DeliveryMethod } from '../types/common';

/**
 * Alert data models for the Multilingual Mandi AI Platform
 * Validates: Requirements 8.1, 8.5
 */

export const PriceAlertSchema = z.object({
  alertId: z.string().uuid('Invalid alert ID format'),
  userId: z.string().uuid('Invalid user ID format'),
  commodity: z.string().min(1, 'Commodity is required'),
  targetPrice: z.number().positive('Target price must be positive'),
  condition: z.enum(['above', 'below']),
  markets: z.array(z.string()).min(1, 'At least one market required'),
  isActive: z.boolean(),
  deliveryMethods: z.array(z.enum(['sms', 'voice', 'push'])).min(1, 'At least one delivery method required'),
  language: z.enum(['telugu', 'hindi', 'tamil', 'marathi', 'gujarati', 'english']),
  createdAt: z.date(),
  lastTriggered: z.date().optional()
});

export type PriceAlert = z.infer<typeof PriceAlertSchema>;

export const CreatePriceAlertSchema = PriceAlertSchema.omit({
  alertId: true,
  createdAt: true,
  lastTriggered: true
});

export type CreatePriceAlert = z.infer<typeof CreatePriceAlertSchema>;

export const TrendAlertSchema = z.object({
  alertId: z.string().uuid('Invalid alert ID format'),
  commodity: z.string().min(1, 'Commodity is required'),
  market: z.string().min(1, 'Market is required'),
  priceChange: z.number(), // Can be negative
  percentageChange: z.number(), // Can be negative
  timeframe: z.string().min(1, 'Timeframe is required'),
  significance: z.enum(['minor', 'moderate', 'major']),
  affectedUsers: z.array(z.string().uuid()),
  generatedAt: z.date()
});

export type TrendAlert = z.infer<typeof TrendAlertSchema>;

export const NotificationSchema = z.object({
  notificationId: z.string().uuid('Invalid notification ID format'),
  userId: z.string().uuid('Invalid user ID format'),
  type: z.enum(['price_alert', 'trend_alert', 'system_message']),
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  language: z.enum(['telugu', 'hindi', 'tamil', 'marathi', 'gujarati', 'english']),
  deliveryMethod: z.enum(['sms', 'voice', 'push']),
  status: z.enum(['pending', 'sent', 'delivered', 'failed']),
  createdAt: z.date(),
  sentAt: z.date().optional(),
  deliveredAt: z.date().optional()
});

export type Notification = z.infer<typeof NotificationSchema>;