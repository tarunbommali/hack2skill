/**
 * Price Intelligence API Routes
 * Validates: Requirements 1.1, 2.1, 2.2, 2.3
 */

import { Router, Request, Response } from 'express';
import { PriceService } from '../services/priceService';
import { Location, TypeGuards } from '@mandi-platform/shared';

const router = Router();
const priceService = new PriceService();

/**
 * GET /prices/:commodity
 * Get current prices for a specific commodity
 */
router.get('/prices/:commodity', async (req: Request, res: Response) => {
  try {
    const { commodity } = req.params;
    const { state, district, nearestMandi } = req.query;

    // Validate commodity name
    if (!TypeGuards.isValidCommodityName(commodity)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_COMMODITY',
          message: 'Invalid commodity name format'
        },
        timestamp: new Date()
      });
    }

    // Build location object if provided
    let location: Location | undefined;
    if (state && district && nearestMandi) {
      const locationData = {
        state: state as string,
        district: district as string,
        nearestMandi: nearestMandi as string
      };
      
      if (!TypeGuards.isValidLocation(locationData)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_LOCATION',
            message: 'Invalid location parameters'
          },
          timestamp: new Date()
        });
      }

      location = locationData;
    }

    const result = await priceService.getCommodityPrices(commodity, location);
    
    const statusCode = result.success ? 200 : 503;
    res.status(statusCode).json(result);

  } catch (error: any) {
    console.error('[PriceRoutes] Error in GET /prices/:commodity:', error);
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
 * POST /prices/regional-analysis
 * Perform regional price analysis
 */
router.post('/regional-analysis', async (req: Request, res: Response) => {
  try {
    const { commodity, baseLocation, maxDistance } = req.body;

    // Validate required fields
    if (!commodity || !baseLocation) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'Commodity and baseLocation are required'
        },
        timestamp: new Date()
      });
    }

    // Validate commodity
    if (!TypeGuards.isValidCommodityName(commodity)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_COMMODITY',
          message: 'Invalid commodity name'
        },
        timestamp: new Date()
      });
    }

    // Validate location
    if (!TypeGuards.isValidLocation(baseLocation)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_LOCATION',
          message: 'Invalid base location'
        },
        timestamp: new Date()
      });
    }

    // Validate maxDistance if provided
    const distance = maxDistance ? parseInt(maxDistance) : 200;
    if (distance < 10 || distance > 500) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_DISTANCE',
          message: 'Max distance must be between 10 and 500 km'
        },
        timestamp: new Date()
      });
    }

    const result = await priceService.performRegionalAnalysis(
      commodity,
      baseLocation,
      distance
    );

    const statusCode = result.success ? 200 : 503;
    res.status(statusCode).json(result);

  } catch (error: any) {
    console.error('[PriceRoutes] Error in POST /regional-analysis:', error);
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
 * GET /markets/:state
 * Get list of markets in a state
 */
router.get('/markets/:state', async (req: Request, res: Response) => {
  try {
    const { state } = req.params;

    // Validate state
    if (!TypeGuards.isIndianState(state)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_STATE',
          message: 'Invalid Indian state name'
        },
        timestamp: new Date()
      });
    }

    // For now, return mock data - in production, would fetch from eNAM API
    const mockMarkets = [
      'Mumbai APMC',
      'Pune APMC',
      'Nashik APMC',
      'Aurangabad APMC',
      'Kolhapur APMC'
    ];

    res.json({
      success: true,
      data: mockMarkets,
      timestamp: new Date(),
      connectivityStatus: 'online'
    });

  } catch (error: any) {
    console.error('[PriceRoutes] Error in GET /markets/:state:', error);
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
 * GET /health
 * Health check endpoint
 */
router.get('/health', async (req: Request, res: Response) => {
  try {
    const result = await priceService.healthCheck();
    const statusCode = result.success ? 200 : 503;
    res.status(statusCode).json(result);
  } catch (error: any) {
    res.status(503).json({
      success: false,
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Health check failed'
      },
      timestamp: new Date()
    });
  }
});

export default router;