import { Router } from 'express';
import healthRoutes from './health';

const router = Router();

// Health check routes
router.use('/', healthRoutes);

// API version prefix
const v1Router = Router();

// Placeholder routes for microservices
// These will proxy requests to the respective services

v1Router.get('/prices/*', (req, res) => {
  res.status(501).json({
    success: false,
    error: 'Price Intelligence Service not yet implemented',
    service: 'price-intelligence'
  });
});

v1Router.all('/auth/*', (req, res) => {
  res.status(501).json({
    success: false,
    error: 'User Management Service not yet implemented',
    service: 'user-management'
  });
});

v1Router.all('/speech/*', (req, res) => {
  res.status(501).json({
    success: false,
    error: 'Language Processing Service not yet implemented',
    service: 'language-processing'
  });
});

v1Router.all('/negotiate/*', (req, res) => {
  res.status(501).json({
    success: false,
    error: 'Negotiation Coach Service not yet implemented',
    service: 'negotiation-coach'
  });
});

v1Router.all('/alerts/*', (req, res) => {
  res.status(501).json({
    success: false,
    error: 'Alert Service not yet implemented',
    service: 'alert-service'
  });
});

// Mount v1 routes
router.use('/api/v1', v1Router);

export default router;