/**
 * Alert Service Application
 * Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import alertRoutes from './routes/alertRoutes';
import { config } from './config/index';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    success: false,
    error: 'Too many requests, please try again later',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});
app.use(limiter);

// Body parsing and compression
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/v1/alerts', alertRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      service: 'Multilingual Mandi AI Platform - Alert Service',
      version: '1.0.0',
      status: 'running',
      endpoints: [
        'POST /api/v1/alerts/rules - Create alert rule',
        'GET /api/v1/alerts/rules/:userId - Get user alert rules',
        'PUT /api/v1/alerts/rules/:ruleId - Update alert rule',
        'DELETE /api/v1/alerts/rules/:ruleId - Delete alert rule',
        'POST /api/v1/alerts/price-update - Process price update',
        'GET /api/v1/alerts/trends - Get market trends',
        'POST /api/v1/alerts/test-notifications - Test notifications',
        'GET /api/v1/alerts/stats - Get alert statistics',
        'GET /api/v1/alerts/health - Health check'
      ]
    },
    message: 'Alert Service API is running'
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      service: 'alert-service',
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    },
    message: 'Service is healthy'
  });
});

// Error handling middleware
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', error);
  
  res.status(error.status || 500).json({
    success: false,
    error: error.message || 'Internal server error',
    code: error.code || 'INTERNAL_ERROR',
    ...(config.nodeEnv === 'development' && { stack: error.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    code: 'NOT_FOUND'
  });
});

export default app;