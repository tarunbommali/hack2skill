/**
 * OTP (One-Time Password) model for phone verification
 * Validates: Requirements 7.1, 7.3
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IOTP extends Document {
  phoneNumber: string;
  otp: string;
  purpose: 'registration' | 'login' | 'password_reset';
  attempts: number;
  isUsed: boolean;
  expiresAt: Date;
  createdAt: Date;
  
  // Methods
  isExpired(): boolean;
  canAttempt(): boolean;
  incrementAttempts(): Promise<IOTP>;
  markAsUsed(): Promise<IOTP>;
}

const OTPSchema = new Schema<IOTP>({
  phoneNumber: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^\+91[6-9]\d{9}$/.test(v);
      },
      message: 'Invalid Indian phone number format'
    }
  },
  otp: {
    type: String,
    required: true,
    length: 6
  },
  purpose: {
    type: String,
    required: true,
    enum: ['registration', 'login', 'password_reset']
  },
  attempts: {
    type: Number,
    default: 0,
    max: 3
  },
  isUsed: {
    type: Boolean,
    default: false
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expireAfterSeconds: 0 } // MongoDB TTL index
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for efficient queries
OTPSchema.index({ phoneNumber: 1, purpose: 1, isUsed: 1 });

// Methods
OTPSchema.methods.isExpired = function(): boolean {
  return new Date() > this.expiresAt;
};

OTPSchema.methods.canAttempt = function(): boolean {
  return this.attempts < 3 && !this.isUsed && !this.isExpired();
};

OTPSchema.methods.incrementAttempts = function(): Promise<IOTP> {
  return this.updateOne({ $inc: { attempts: 1 } });
};

OTPSchema.methods.markAsUsed = function(): Promise<IOTP> {
  return this.updateOne({ $set: { isUsed: true } });
};

export const OTP = mongoose.model<IOTP>('OTP', OTPSchema);