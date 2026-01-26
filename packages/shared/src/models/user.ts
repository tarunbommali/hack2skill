import { z } from 'zod';
import { Language, UserType, Location } from '../types/common';

/**
 * User Profile data model for the Multilingual Mandi AI Platform
 * Validates: Requirements 7.2, 7.4
 */

export const LocationSchema = z.object({
  state: z.string().min(1, 'State is required'),
  district: z.string().min(1, 'District is required'),
  nearestMandi: z.string().min(1, 'Nearest mandi is required')
});

export const UserProfileSchema = z.object({
  userId: z.string().uuid('Invalid user ID format'),
  phoneNumber: z.string().regex(/^\+91[6-9]\d{9}$/, 'Invalid Indian phone number'),
  preferredLanguage: z.enum(['telugu', 'hindi', 'tamil', 'marathi', 'gujarati', 'english']),
  location: LocationSchema,
  primaryCommodities: z.array(z.string()).min(1, 'At least one commodity required'),
  userType: z.enum(['farmer', 'vendor', 'trader', 'buyer']),
  createdAt: z.date(),
  lastActive: z.date()
});

export type UserProfile = z.infer<typeof UserProfileSchema>;

export const CreateUserProfileSchema = UserProfileSchema.omit({
  userId: true,
  createdAt: true,
  lastActive: true
});

export type CreateUserProfile = z.infer<typeof CreateUserProfileSchema>;

export const UpdateUserProfileSchema = UserProfileSchema.partial().omit({
  userId: true,
  createdAt: true
});

export type UpdateUserProfile = z.infer<typeof UpdateUserProfileSchema>;