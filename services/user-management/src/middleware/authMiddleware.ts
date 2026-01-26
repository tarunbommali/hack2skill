/**
 * Authentication middleware for protected routes
 * Validates: Requirements 7.3, 9.1
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/userModel';
import { config } from '../config/index';

export interface AuthenticatedRequest extends Request {
  user?: any;
  userId?: string;
}

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: {
          code: 'MISSING_TOKEN',
          message: 'Authorization token is required'
        },
        timestamp: new Date()
      });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    if (!token) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid authorization token'
        },
        timestamp: new Date()
      });
      return;
    }

    // Verify JWT token
    const decoded = jwt.verify(token, config.jwt.secret) as any;
    
    if (!decoded.userId) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN_PAYLOAD',
          message: 'Invalid token payload'
        },
        timestamp: new Date()
      });
      return;
    }

    // Fetch user from database
    const user = await User.findOne({ userId: decoded.userId });
    
    if (!user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'User not found'
        },
        timestamp: new Date()
      });
      return;
    }

    // Check if user account is locked
    if (user.security?.lockedUntil && user.security.lockedUntil > new Date()) {
      res.status(401).json({
        success: false,
        error: {
          code: 'ACCOUNT_LOCKED',
          message: 'Account is temporarily locked'
        },
        timestamp: new Date()
      });
      return;
    }

    // Update last active timestamp
    user.lastActive = new Date();
    await user.save();

    // Attach user to request - create user profile manually
    const userProfile = {
      userId: user.userId,
      phoneNumber: user.phoneNumber,
      preferredLanguage: user.preferredLanguage,
      location: user.location,
      primaryCommodities: user.primaryCommodities,
      userType: user.userType,
      createdAt: user.createdAt,
      lastActive: user.lastActive
    };
    
    req.user = userProfile;
    req.userId = user.userId;
    
    next();

  } catch (error: any) {
    console.error('[AuthMiddleware] Token verification failed:', {
      error: error.message,
      timestamp: new Date().toISOString()
    });

    if (error.name === 'JsonWebTokenError') {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid authorization token'
        },
        timestamp: new Date()
      });
      return;
    }

    if (error.name === 'TokenExpiredError') {
      res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Authorization token has expired'
        },
        timestamp: new Date()
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error'
      },
      timestamp: new Date()
    });
  }
};