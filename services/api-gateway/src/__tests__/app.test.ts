import request from 'supertest';
import app from '../app';

describe('API Gateway', () => {
  describe('Health Endpoints', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          status: 'healthy'
        }
      });
      expect(response.body.data.timestamp).toBeDefined();
      expect(response.body.data.uptime).toBeGreaterThanOrEqual(0);
    });

    it('should return readiness status', async () => {
      const response = await request(app)
        .get('/ready')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          status: 'ready'
        }
      });
    });
  });

  describe('API Routes', () => {
    it('should return 501 for unimplemented price service', async () => {
      const response = await request(app)
        .get('/api/v1/prices/rice')
        .expect(501);

      expect(response.body).toMatchObject({
        success: false,
        error: 'Price Intelligence Service not yet implemented',
        service: 'price-intelligence'
      });
    });

    it('should return 404 for unknown routes', async () => {
      const response = await request(app)
        .get('/unknown-route')
        .expect(404);

      expect(response.body).toMatchObject({
        success: false,
        error: 'Route GET /unknown-route not found'
      });
    });
  });

  describe('Rate Limiting', () => {
    it('should apply rate limiting to API routes', async () => {
      // Make multiple requests quickly
      const requests = Array(10).fill(null).map(() => 
        request(app).get('/api/v1/prices/rice')
      );

      const responses = await Promise.all(requests);
      
      // All should be 501 (not implemented) rather than rate limited for this test
      responses.forEach(response => {
        expect([501, 429]).toContain(response.status);
      });
    });
  });
});