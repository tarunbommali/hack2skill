/**
 * User data models for MongoDB
 * Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5
 */

import mongoose, { Schema, Document } from 'mongoose';
import { UserProfile, SUPPORTED_LANGUAGES, INDIAN_STATES, COMMON_COMMODITIES } from '@mandi-platform/shared';

export interface IUser extends Document {
  userId: string;
  phoneNumber: string;
  isPhoneVerified: boolean;
  preferredLanguage: string;
  location: {
    state: string;
    district: string;
    nearestMandi: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  primaryCommodities: string[];
  userType: 'farmer' | 'vendor' | 'trader' | 'buyer';
  profile: {
    name?: string;
    age?: number;
    farmSize?: number; // in acres
    experience?: number; // in years
  };
  preferences: {
    notifications: {
      sms: boolean;
      voice: boolean;
      push: boolean;
    };
    priceAlerts: boolean;
    marketingConsent: boolean;
  };
  security: {
    loginAttempts: number;
    lockedUntil?: Date;
    lastLogin?: Date;
    passwordHash?: string; // Optional for OTP-only users
  };
  createdAt: Date;
  updatedAt: Date;
  lastActive: Date;
  
  // Methods
  toUserProfile(): UserProfile;
  isLocked(): boolean;
  incrementLoginAttempts(): Promise<IUser>;
  resetLoginAttempts(): Promise<IUser>;
}

const UserSchema = new Schema<IUser>({
  userId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  phoneNumber: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function(v: string) {
        return /^\+91[6-9]\d{9}$/.test(v);
      },
      message: 'Invalid Indian phone number format'
    }
  },
  isPhoneVerified: {
    type: Boolean,
    default: false
  },
  preferredLanguage: {
    type: String,
    required: true,
    enum: SUPPORTED_LANGUAGES,
    default: 'hindi'
  },
  location: {
    state: {
      type: String,
      required: true,
      enum: INDIAN_STATES
    },
    district: {
      type: String,
      required: true,
      maxlength: 100
    },
    nearestMandi: {
      type: String,
      required: true,
      maxlength: 200
    },
    coordinates: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 }
    }
  },
  primaryCommodities: [{
    type: String,
    enum: COMMON_COMMODITIES
  }],
  userType: {
    type: String,
    required: true,
    enum: ['farmer', 'vendor', 'trader', 'buyer']
  },
  profile: {
    name: { type: String, maxlength: 100 },
    age: { type: Number, min: 18, max: 100 },
    farmSize: { type: Number, min: 0, max: 10000 },
    experience: { type: Number, min: 0, max: 80 }
  },
  preferences: {
    notifications: {
      sms: { type: Boolean, default: true },
      voice: { type: Boolean, default: false },
      push: { type: Boolean, default: true }
    },
    priceAlerts: { type: Boolean, default: true },
    marketingConsent: { type: Boolean, default: false }
  },
  security: {
    loginAttempts: { type: Number, default: 0 },
    lockedUntil: Date,
    lastLogin: Date,
    passwordHash: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(_doc, ret) {
      delete (ret as any).security?.passwordHash;
      delete (ret as any).__v;
      return ret;
    }
  }
});

// Indexes for performance
UserSchema.index({ phoneNumber: 1 });
UserSchema.index({ 'location.state': 1, 'location.district': 1 });
UserSchema.index({ primaryCommodities: 1 });
UserSchema.index({ userType: 1 });
UserSchema.index({ lastActive: 1 });

// Pre-save middleware
UserSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Methods
UserSchema.methods.toUserProfile = function(): UserProfile {
  return {
    userId: this.userId,
    phoneNumber: this.phoneNumber,
    preferredLanguage: this.preferredLanguage,
    location: this.location,
    primaryCommodities: this.primaryCommodities,
    userType: this.userType,
    createdAt: this.createdAt,
    lastActive: this.lastActive
  };
};

UserSchema.methods.isLocked = function(): boolean {
  return !!(this.security.lockedUntil && this.security.lockedUntil > new Date());
};

UserSchema.methods.incrementLoginAttempts = function(): Promise<IUser> {
  // If we have a previous lock that has expired, restart at 1
  if (this.security.lockedUntil && this.security.lockedUntil < new Date()) {
    return this.updateOne({
      $unset: { 'security.lockedUntil': 1 },
      $set: { 'security.loginAttempts': 1 }
    });
  }
  
  const updates: any = { $inc: { 'security.loginAttempts': 1 } };
  
  // Lock account after max attempts
  if (this.security.loginAttempts + 1 >= 5 && !this.isLocked()) {
    updates.$set = {
      'security.lockedUntil': new Date(Date.now() + 30 * 60 * 1000) // 30 minutes
    };
  }
  
  return this.updateOne(updates);
};

UserSchema.methods.resetLoginAttempts = function(): Promise<IUser> {
  return this.updateOne({
    $unset: {
      'security.loginAttempts': 1,
      'security.lockedUntil': 1
    }
  });
};

export const User = mongoose.model<IUser>('User', UserSchema);