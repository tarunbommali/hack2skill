/**
 * Authentication Service with OTP-based verification
 * Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5
 */

import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { User, IUser } from '../models/userModel';
import { OTP, IOTP } from '../models/otpModel';
import { SMSService } from './smsService';
import { UserProfile, ApiResponse, TypeGuards, ERROR_CODES } from '@mandi-platform/shared';
import { config } from '../config/index';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRequest {
  phoneNumber: string;
  otp?: string;
  password?: string;
}

export interface RegisterRequest {
  phoneNumber: string;
  otp: string;
  preferredLanguage: string;
  location: {
    state: string;
    district: string;
    nearestMandi: string;
  };
  primaryCommodities: string[];
  userType: 'farmer' | 'vendor' | 'trader' | 'buyer';
  profile?: {
    name?: string;
    age?: number;
    farmSize?: number;
    experience?: number;
  };
}

export class AuthService {
  private smsService: SMSService;

  constructor() {
    this.smsService = new SMSService();
  }

  /**
   * Send OTP for phone verification
   */
  async sendOTP(
    phoneNumber: string,
    purpose: 'registration' | 'login' | 'password_reset' = 'login'
  ): Promise<ApiResponse<{ otpSent: boolean; expiresIn: number }>> {
    try {
      // Validate phone number
      if (!TypeGuards.isValidPhoneNumber(phoneNumber)) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.INVALID_OTP,
            message: 'Invalid phone number format'
          },
          timestamp: new Date()
        };
      }

      // Check for existing user based on purpose
      const existingUser = await User.findOne({ phoneNumber });
      
      if (purpose === 'registration' && existingUser) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.UNAUTHORIZED,
            message: 'Phone number already registered'
          },
          timestamp: new Date()
        };
      }

      if (purpose === 'login' && !existingUser) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.UNAUTHORIZED,
            message: 'Phone number not registered'
          },
          timestamp: new Date()
        };
      }

      // Check for recent OTP requests (rate limiting)
      const recentOTP = await OTP.findOne({
        phoneNumber,
        purpose,
        createdAt: { $gte: new Date(Date.now() - config.otp.resendCooldownMinutes * 60 * 1000) }
      });

      if (recentOTP && !recentOTP.isExpired()) {
        const remainingTime = Math.ceil((recentOTP.expiresAt.getTime() - Date.now()) / 1000);
        return {
          success: false,
          error: {
            code: ERROR_CODES.RATE_LIMIT_EXCEEDED,
            message: `Please wait ${Math.ceil(remainingTime / 60)} minutes before requesting another OTP`
          },
          timestamp: new Date()
        };
      }

      // Generate new OTP
      const otpCode = this.generateOTP();
      const expiresAt = new Date(Date.now() + config.otp.expiryMinutes * 60 * 1000);

      // Save OTP to database
      const otpRecord = new OTP({
        phoneNumber,
        otp: otpCode,
        purpose,
        expiresAt
      });

      await otpRecord.save();

      // Send SMS
      const smsResult = await this.smsService.sendOTP(phoneNumber, otpCode, purpose);
      
      if (!smsResult.success) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.NETWORK_TIMEOUT,
            message: 'Failed to send OTP. Please try again.'
          },
          timestamp: new Date()
        };
      }

      return {
        success: true,
        data: {
          otpSent: true,
          expiresIn: config.otp.expiryMinutes * 60
        },
        timestamp: new Date()
      };

    } catch (error: any) {
      console.error('[AuthService] Error sending OTP:', error);
      return {
        success: false,
        error: {
          code: ERROR_CODES.NETWORK_TIMEOUT,
          message: 'Failed to send OTP'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Verify OTP and return tokens for login
   */
  async verifyOTPAndLogin(loginRequest: LoginRequest): Promise<ApiResponse<{
    user: UserProfile;
    tokens: AuthTokens;
    isNewUser: boolean;
  }>> {
    try {
      const { phoneNumber, otp } = loginRequest;

      if (!otp) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.INVALID_OTP,
            message: 'OTP is required'
          },
          timestamp: new Date()
        };
      }

      // Find and verify OTP
      const otpRecord = await OTP.findOne({
        phoneNumber,
        otp,
        purpose: 'login',
        isUsed: false
      });

      if (!otpRecord || !otpRecord.canAttempt()) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.INVALID_OTP,
            message: 'Invalid or expired OTP'
          },
          timestamp: new Date()
        };
      }

      // Find user
      const user = await User.findOne({ phoneNumber });
      if (!user) {
        await otpRecord.incrementAttempts();
        return {
          success: false,
          error: {
            code: ERROR_CODES.UNAUTHORIZED,
            message: 'User not found'
          },
          timestamp: new Date()
        };
      }

      // Check if account is locked
      if (user.isLocked()) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.UNAUTHORIZED,
            message: 'Account temporarily locked due to multiple failed attempts'
          },
          timestamp: new Date()
        };
      }

      // Mark OTP as used
      await otpRecord.markAsUsed();

      // Reset login attempts and update last login
      await user.resetLoginAttempts();
      user.security.lastLogin = new Date();
      user.lastActive = new Date();
      await user.save();

      // Generate tokens
      const tokens = this.generateTokens(user);

      return {
        success: true,
        data: {
          user: user.toUserProfile(),
          tokens,
          isNewUser: false
        },
        timestamp: new Date()
      };

    } catch (error: any) {
      console.error('[AuthService] Error verifying OTP:', error);
      return {
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Authentication failed'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Register new user with OTP verification
   */
  async registerUser(registerRequest: RegisterRequest): Promise<ApiResponse<{
    user: UserProfile;
    tokens: AuthTokens;
  }>> {
    try {
      const { phoneNumber, otp, preferredLanguage, location, primaryCommodities, userType, profile } = registerRequest;

      // Verify OTP first
      const otpRecord = await OTP.findOne({
        phoneNumber,
        otp,
        purpose: 'registration',
        isUsed: false
      });

      if (!otpRecord || !otpRecord.canAttempt()) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.INVALID_OTP,
            message: 'Invalid or expired OTP'
          },
          timestamp: new Date()
        };
      }

      // Check if user already exists
      const existingUser = await User.findOne({ phoneNumber });
      if (existingUser) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.UNAUTHORIZED,
            message: 'Phone number already registered'
          },
          timestamp: new Date()
        };
      }

      // Validate input data
      if (!TypeGuards.isLanguage(preferredLanguage)) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.UNSUPPORTED_LANGUAGE,
            message: 'Unsupported language'
          },
          timestamp: new Date()
        };
      }

      if (!TypeGuards.isValidLocation(location)) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.INVALID_LOCATION,
            message: 'Invalid location data'
          },
          timestamp: new Date()
        };
      }

      // Create new user
      const userId = this.generateUserId();
      const newUser = new User({
        userId,
        phoneNumber,
        isPhoneVerified: true,
        preferredLanguage,
        location,
        primaryCommodities,
        userType,
        profile: profile || {},
        preferences: {
          notifications: {
            sms: true,
            voice: false,
            push: true
          },
          priceAlerts: true,
          marketingConsent: false
        }
      });

      await newUser.save();

      // Mark OTP as used
      await otpRecord.markAsUsed();

      // Generate tokens
      const tokens = this.generateTokens(newUser);

      return {
        success: true,
        data: {
          user: newUser.toUserProfile(),
          tokens
        },
        timestamp: new Date()
      };

    } catch (error: any) {
      console.error('[AuthService] Error registering user:', error);
      return {
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Registration failed'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<ApiResponse<AuthTokens>> {
    try {
      const decoded = jwt.verify(refreshToken, config.jwt.secret) as any;
      
      const user = await User.findOne({ userId: decoded.userId });
      if (!user) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.UNAUTHORIZED,
            message: 'Invalid refresh token'
          },
          timestamp: new Date()
        };
      }

      const tokens = this.generateTokens(user);

      return {
        success: true,
        data: tokens,
        timestamp: new Date()
      };

    } catch (error: any) {
      return {
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Invalid refresh token'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Verify JWT token and return user
   */
  async verifyToken(token: string): Promise<ApiResponse<UserProfile>> {
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as any;
      
      const user = await User.findOne({ userId: decoded.userId });
      if (!user) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.UNAUTHORIZED,
            message: 'User not found'
          },
          timestamp: new Date()
        };
      }

      // Update last active
      user.lastActive = new Date();
      await user.save();

      return {
        success: true,
        data: user.toUserProfile(),
        timestamp: new Date()
      };

    } catch (error: any) {
      return {
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Invalid token'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Generate OTP code
   */
  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Generate unique user ID
   */
  private generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate JWT tokens
   */
  private generateTokens(user: IUser): AuthTokens {
    const payload = {
      userId: user.userId,
      phoneNumber: user.phoneNumber,
      userType: user.userType
    };

    const accessToken = jwt.sign(payload, config.jwt.secret as string, {
      expiresIn: config.jwt.expiresIn as any
    });

    const refreshToken = jwt.sign(payload, config.jwt.secret as string, {
      expiresIn: config.jwt.refreshExpiresIn as any
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 7 * 24 * 60 * 60 // 7 days in seconds
    };
  }
}