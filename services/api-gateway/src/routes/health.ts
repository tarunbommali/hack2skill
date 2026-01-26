import { Router, Request, Response } from 'express';

const router = Router();

/**
 * Health check endpoint for the API Gateway
 * Used for monitoring and load balancer health checks
 */
router.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    }
  });
});

/**
 * Readiness check endpoint
 * Indicates if the service is ready to handle requests
 */
router.get('/ready', (req: Request, res: Response) => {
  // Add checks for database connections, external services, etc.
  const isReady = true; // Placeholder - implement actual readiness checks
  
  if (isReady) {
    res.json({
      success: true,
      data: {
        status: 'ready',
        timestamp: new Date().toISOString()
      }
    });
  } else {
    res.status(503).json({
      success: false,
      error: 'Service not ready',
      timestamp: new Date().toISOString()
    });
  }
});

export default router;