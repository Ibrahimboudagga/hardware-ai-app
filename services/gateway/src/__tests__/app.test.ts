import { createApp } from '../app';
import type { GatewayConfig } from '../config';
import request from 'supertest';

// Mock http-proxy-middleware since it's ESM-only and can't be transformed by Jest
jest.mock('http-proxy-middleware', () => ({
  createProxyMiddleware: () => (_req: any, res: any) => {
    res.status(502).json({ error: { code: 'SERVICE_UNAVAILABLE', message: 'Service not available in test' } });
  },
}));

const testConfig: GatewayConfig = {
  port: 3000,
  services: {
    auth: 'http://localhost:3001',
    product: 'http://localhost:3002',
    inventory: 'http://localhost:3003',
    order: 'http://localhost:3004',
    ai: 'http://localhost:3005',
    navigation: 'http://localhost:3006',
    loyalty: 'http://localhost:3007',
    notification: 'http://localhost:3008',
    analytics: 'http://localhost:3009',
  },
  rateLimit: {
    windowMs: 900000,
    maxRequests: 1000, // high limit for tests
  },
  cors: {
    origins: ['http://localhost:3000'],
  },
  jwt: {
    secret: 'test-secret',
    issuer: 'hardware-store',
  },
};

describe('API Gateway App', () => {
  const app = createApp(testConfig);

  describe('GET /health', () => {
    it('should return status ok with timestamp', async () => {
      const response = await request(app).get('/health').expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('timestamp');
      expect(new Date(response.body.timestamp).getTime()).not.toBeNaN();
    });
  });

  describe('CORS headers', () => {
    it('should include CORS headers for allowed origins', async () => {
      const response = await request(app)
        .get('/health')
        .set('Origin', 'http://localhost:3000');

      expect(response.headers['access-control-allow-origin']).toBe('http://localhost:3000');
      expect(response.headers['access-control-allow-credentials']).toBe('true');
    });

    it('should handle preflight OPTIONS requests', async () => {
      const response = await request(app)
        .options('/health')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'GET');

      expect(response.status).toBe(204);
      expect(response.headers['access-control-allow-methods']).toContain('GET');
    });
  });

  describe('Authentication', () => {
    it('should allow unauthenticated access to /health', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
    });

    it('should return 401 for protected routes without token', async () => {
      const response = await request(app).get('/inventory/stock');
      // The proxy will fail to connect, but auth should pass for guest routes
      // For non-guest routes without a token, we get 401
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });
  });

  describe('Error handling', () => {
    it('should return consistent ErrorResponse format for auth errors', async () => {
      const response = await request(app)
        .get('/loyalty/balance')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toHaveProperty('code');
      expect(response.body.error).toHaveProperty('message');
      expect(response.body).toHaveProperty('statusCode');
      expect(response.body).toHaveProperty('timestamp');
    });
  });
});
