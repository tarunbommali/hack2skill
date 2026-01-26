/**
 * Authentication API Routes
 * Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5
 */

import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import rateLimit from 'express-rate-limit';
import { AuthService } from '../services/authService';
import { authMiddleware, AuthenticatedRequest } from '../middleware/authMiddleware';

// Local type guards for validation
const isValidPhoneNumber = (phone: string): boolean => /^\+91[6-9]\d{9}$/.test(phone);
const isValidLocation = (location: any): boolean => 
  location && 
  typeof location.state === 'string' && location.state.length > 0 &&
  typeof location.district === 'string' && location.district.length > 0 &&
  typeof location.nearestMandi === 'string' && location.nearestMandi.length > 0;
const isValidCommodityName = (name: string): boolean => 
  typeof name === 'string' && name.length >= 2 && name.length <= 100 && /^[a-zA-Z0-9\s\-\/]+$/.test(name);

const router = Router();
const authService = new AuthService();

// Rate limiting for authentication endpoints
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts. Please try again later.'
    },
    timestamp: new Date()
  },
  standardHeaders: true,
  legacyHeaders: false
});

const otpRateLimit = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 3, // 3 OTP requests per window
  message: {
    success: false,
    error: {
      code: 'OTP_RATE_LIMIT_EXCEEDED',
      message: 'Too many OTP requests. Please wait before requesting another.'
    },
    timestamp: new Date()
  }
});

// Validation error handler
const handleValidationErrors = (req: Request, res: Response, next: Function) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input data',
        details: errors.array().map(err => ({
          field: err.type === 'field' ? err.path : 'unknown',
          message: err.msg
        }))
      },
      timestamp: new Date()
    });
  }
  next();
};

/**
 * POST /auth/send-otp
 * Send OTP for phone verification
 */
router.post('/send-otp', 
  otpRateLimit,
  [
    body('phoneNumber')
      .matches(/^\+91[6-9]\d{9}$/)
      .withMessage('Invalid Indian phone number format')
      .customSanitizer(value => value?.trim()),
    body('purpose')
      .optional()
      .isIn(['registration', 'login', 'password_reset'])
      .withMessage('Invalid purpose')
      .customSanitizer(value => value?.trim())
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { phoneNumber, purpose = 'login' } = req.body;
      
      // Additional security: Validate phone number with local type guard
      if (!isValidPhoneNumber(phoneNumber)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_PHONE_NUMBER',
            message: 'Phone number format is invalid'
          },
          timestamp: new Date()
        });
      }

      const result = await authService.sendOTP(phoneNumber, purpose);
      
      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);

    } catch (error: any) {
      console.error('[AuthRoutes] Error in POST /send-otp:', {
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
        timestamp: new Date().toISOString()
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal server error'
        },
        timestamp: new Date()
      });
    }
  }
);

/**
 * POST /auth/login
 * Login with OTP verification
 */
router.post('/login',
  authRateLimit,
  [
    body('phoneNumber')
      .matches(/^\+91[6-9]\d{9}$/)
      .withMessage('Invalid Indian phone number format')
      .customSanitizer(value => value?.trim()),
    body('otp')
      .isLength({ min: 6, max: 6 })
      .isNumeric()
      .withMessage('OTP must be 6 digits')
      .customSanitizer(value => value?.trim())
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const result = await authService.verifyOTPAndLogin(req.body);
      
      const statusCode = result.success ? 200 : 401;
      res.status(statusCode).json(result);

    } catch (error: any) {
      console.error('[AuthRoutes] Error in POST /login:', {
        error: error.message,
        phoneNumber: req.body.phoneNumber ? 'provided' : 'missing',
        timestamp: new Date().toISOString()
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal server error'
        },
        timestamp: new Date()
      });
    }
  }
);

/**
 * POST /auth/register
 * Register new user with OTP verification
 */
router.post('/register',
  authRateLimit,
  [
    body('phoneNumber')
      .matches(/^\+91[6-9]\d{9}$/)
      .withMessage('Invalid Indian phone number format')
      .customSanitizer(value => value?.trim()),
    body('otp')
      .isLength({ min: 6, max: 6 })
      .isNumeric()
      .withMessage('OTP must be 6 digits')
      .customSanitizer(value => value?.trim()),
    body('preferredLanguage')
      .isIn(['telugu', 'hindi', 'tamil', 'marathi', 'gujarati', 'english'])
      .withMessage('Invalid language')
      .customSanitizer(value => value?.trim().toLowerCase()),
    body('location.state')
      .notEmpty()
      .isLength({ max: 100 })
      .withMessage('State is required and must be valid')
      .customSanitizer(value => value?.trim()),
    body('location.district')
      .notEmpty()
      .isLength({ max: 100 })
      .withMessage('District is required and must be valid')
      .customSanitizer(value => value?.trim()),
    body('location.nearestMandi')
      .notEmpty()
      .isLength({ max: 200 })
      .withMessage('Nearest mandi is required and must be valid')
      .customSanitizer(value => value?.trim()),
    body('primaryCommodities')
      .isArray({ min: 1, max: 10 })
      .withMessage('At least one commodity is required (max 10)')
      .custom((commodities) => {
        if (!Array.isArray(commodities)) return false;
        return commodities.every(commodity => 
          typeof commodity === 'string' && 
          commodity.trim().length > 0 &&
          commodity.length <= 100
        );
      })
      .withMessage('All commodities must be valid strings'),
    body('userType')
      .isIn(['farmer', 'vendor', 'trader', 'buyer'])
      .withMessage('Invalid user type')
      .customSanitizer(value => value?.trim().toLowerCase())
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      // Additional validation using local type guards
      const { location, primaryCommodities } = req.body;
      
      if (!isValidLocation(location)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_LOCATION',
            message: 'Location data is invalid'
          },
          timestamp: new Date()
        });
      }

      // Validate commodities
      const invalidCommodities = primaryCommodities.filter((commodity: string) => 
        !isValidCommodityName(commodity)
      );
      
      if (invalidCommodities.length > 0) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_COMMODITIES',
            message: 'Some commodity names are invalid',
            details: { invalidCommodities }
          },
          timestamp: new Date()
        });
      }

      const result = await authService.registerUser(req.body);
      
      const statusCode = result.success ? 201 : 400;
      res.status(statusCode).json(result);

    } catch (error: any) {
      console.error('[AuthRoutes] Error in POST /register:', {
        error: error.message,
        phoneNumber: req.body.phoneNumber ? 'provided' : 'missing',
        timestamp: new Date().toISOString()
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal server error'
        },
        timestamp: new Date()
      });
    }
  }
);

/**
 * POST /auth/refresh
 * Refresh access token
 */
router.post('/refresh',
  authRateLimit,
  [
    body('refreshToken')
      .notEmpty()
      .isLength({ min: 10 })
      .withMessage('Valid refresh token is required')
      .customSanitizer(value => value?.trim())
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refreshToken(refreshToken);
      
      const statusCode = result.success ? 200 : 401;
      res.status(statusCode).json(result);

    } catch (error: any) {
      console.error('[AuthRoutes] Error in POST /refresh:', {
        error: error.message,
        hasToken: !!req.body.refreshToken,
        timestamp: new Date().toISOString()
      });
      
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal server error'
        },
        timestamp: new Date()
      });
    }
  }
);

/**
 * GET /auth/me
 * Get current user profile
 */
router.get('/me', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // User is already attached by authMiddleware
    res.json({
      success: true,
      data: req.user,
      timestamp: new Date()
    });

  } catch (error: any) {
    console.error('[AuthRoutes] Error in GET /me:', {
      error: error.message,
      userId: req.userId,
      timestamp: new Date().toISOString()
    });
    
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error'
      },
      timestamp: new Date()
    });
  }
});

/**
 * POST /auth/logout
 * Logout user (client-side token removal)
 */
router.post('/logout', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // In a more sophisticated implementation, we might maintain a blacklist of tokens
    // For now, we rely on client-side token removal
    console.log('[AuthRoutes] User logout:', {
      userId: req.userId,
      timestamp: new Date().toISOString()
    });
    
    res.json({
      success: true,
      data: { message: 'Logged out successfully' },
      timestamp: new Date()
    });

  } catch (error: any) {
    console.error('[AuthRoutes] Error in POST /logout:', {
      error: error.message,
      userId: req.userId,
      timestamp: new Date().toISOString()
    });
    
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error'
      },
      timestamp: new Date()
    });
  }
});

export default router;