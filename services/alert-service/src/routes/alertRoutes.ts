/**
 * Alert Service API Routes
 * Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5
 */

import { Router, Request, Response } from 'express';
import { AlertProcessor, AlertRule } from '../services/alertProcessor';
import { NotificationService } from '../services/notificationService';
import { TrendAnalyzer } from '../services/trendAnalyzer';
import { PriceData, ApiResponse, ERROR_CODES } from '@mandi-platform/shared';

const router = Router();
const alertProcessor = new AlertProcessor();
const notificationService = new NotificationService();
const trendAnalyzer = new TrendAnalyzer();

/**
 * Create new alert rule
 * POST /alerts/rules
 */
router.post('/rules', async (req: Request, res: Response) => {
  try {
    const alertRule: Omit<AlertRule, 'id' | 'createdAt'> = req.body;
    
    const result = await alertProcessor.addAlertRule(alertRule);
    
    if (result.success) {
      res.status(201).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      code: ERROR_CODES.INSUFFICIENT_DATA
    });
  }
});

/**
 * Get user's alert rules
 * GET /alerts/rules/:userId
 */
router.get('/rules/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    
    const rules = alertProcessor.getUserAlertRules(userId);
    
    res.json({
      success: true,
      data: rules,
      message: `Found ${rules.length} alert rules`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      code: ERROR_CODES.INSUFFICIENT_DATA
    });
  }
});

/**
 * Update alert rule
 * PUT /alerts/rules/:ruleId
 */
router.put('/rules/:ruleId', async (req: Request, res: Response) => {
  try {
    const { ruleId } = req.params;
    const updates = req.body;
    
    // Remove existing rule and create updated one
    await alertProcessor.removeAlertRule(ruleId);
    const result = await alertProcessor.addAlertRule({
      ...updates,
      id: ruleId
    });
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      code: ERROR_CODES.INSUFFICIENT_DATA
    });
  }
});

/**
 * Delete alert rule
 * DELETE /alerts/rules/:ruleId
 */
router.delete('/rules/:ruleId', async (req: Request, res: Response) => {
  try {
    const { ruleId } = req.params;
    
    const result = await alertProcessor.removeAlertRule(ruleId);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(404).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      code: ERROR_CODES.INSUFFICIENT_DATA
    });
  }
});

/**
 * Process price update (webhook endpoint)
 * POST /alerts/price-update
 */
router.post('/price-update', async (req: Request, res: Response) => {
  try {
    const priceUpdate = req.body;
    
    // Comprehensive validation of required fields
    if (!priceUpdate.commodity || typeof priceUpdate.commodity !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Invalid or missing commodity field',
        code: ERROR_CODES.INVALID_PRICE_DATA
      });
    }
    
    if (!priceUpdate.location || typeof priceUpdate.location !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Invalid or missing location field',
        code: ERROR_CODES.INVALID_PRICE_DATA
      });
    }
    
    if (!priceUpdate.currentPrice || typeof priceUpdate.currentPrice !== 'number' || priceUpdate.currentPrice <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or missing price value',
        code: ERROR_CODES.INVALID_PRICE_DATA
      });
    }
    
    // Validate state and district are provided
    if (!priceUpdate.state || !priceUpdate.district) {
      return res.status(400).json({
        success: false,
        error: 'State and district are required fields',
        code: ERROR_CODES.INVALID_PRICE_DATA
      });
    }
    
    // Process the price update
    await alertProcessor.processPriceUpdate(priceUpdate);
    
    // Construct and validate price data for trend analyzer
    try {
      const priceData: PriceData = {
        priceId: priceUpdate.priceId || `price-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        commodity: priceUpdate.commodity.trim(),
        variety: priceUpdate.variety?.trim() || 'Standard',
        market: priceUpdate.location.trim(),
        state: priceUpdate.state.trim(),
        district: priceUpdate.district.trim(),
        pricePerUnit: priceUpdate.currentPrice,
        unit: priceUpdate.unit?.trim() || 'Quintal',
        date: new Date(),
        source: (priceUpdate.source === 'enam' || priceUpdate.source === 'state_api' || priceUpdate.source === 'manual') 
          ? priceUpdate.source 
          : 'manual',
        quality: (priceUpdate.quality && ['A', 'B', 'C'].includes(priceUpdate.quality)) 
          ? priceUpdate.quality as 'A' | 'B' | 'C'
          : 'B',
        volume: (typeof priceUpdate.volume === 'number' && priceUpdate.volume >= 0) 
          ? priceUpdate.volume 
          : 0
      };
      
      trendAnalyzer.addPriceData(priceData);
    } catch (validationError: any) {
      console.error('[AlertRoutes] Price data validation failed:', validationError);
      return res.status(400).json({
        success: false,
        error: 'Invalid price data format',
        code: ERROR_CODES.INVALID_PRICE_DATA,
        details: validationError.message
      });
    }
    
    res.json({
      success: true,
      message: 'Price update processed successfully'
    });
  } catch (error: any) {
    console.error('[AlertRoutes] Failed to process price update:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process price update',
      code: ERROR_CODES.INSUFFICIENT_DATA
    });
  }
});

/**
 * Get market trends
 * GET /alerts/trends
 */
router.get('/trends', async (req: Request, res: Response) => {
  try {
    const { commodity, location } = req.query;
    
    if (commodity && location) {
      // Get specific trend
      const trend = trendAnalyzer.getCachedTrend(
        commodity as string, 
        location as string
      );
      
      res.json({
        success: true,
        data: trend,
        message: trend ? 'Trend found' : 'No trend data available'
      });
    } else {
      // Get all trends
      const trends = await trendAnalyzer.analyzeMarketTrends();
      
      res.json({
        success: true,
        data: trends,
        message: `Found ${trends.length} market trends`
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get market trends',
      code: ERROR_CODES.INSUFFICIENT_DATA
    });
  }
});

/**
 * Test notification services
 * POST /alerts/test-notifications
 */
router.post('/test-notifications', async (req: Request, res: Response) => {
  try {
    const result = await notificationService.testNotifications();
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to test notifications',
      code: ERROR_CODES.NETWORK_TIMEOUT
    });
  }
});

/**
 * Get alert statistics
 * GET /alerts/stats
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const stats = alertProcessor.getAlertStats();
    
    res.json({
      success: true,
      data: stats,
      message: 'Alert statistics retrieved'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get alert statistics',
      code: ERROR_CODES.INSUFFICIENT_DATA
    });
  }
});

/**
 * Health check endpoint
 * GET /alerts/health
 */
router.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      service: 'alert-service',
      status: 'healthy',
      timestamp: new Date().toISOString()
    },
    message: 'Alert service is running'
  });
});

export default router;