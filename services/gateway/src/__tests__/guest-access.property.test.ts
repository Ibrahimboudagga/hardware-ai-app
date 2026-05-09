/**
 * Property Test: Guest Access Restriction
 * Validates: Requirements 1.6
 *
 * Property 2: While a customer is in guest browsing mode, the Customer_App SHALL
 * restrict access to cart, checkout, loyalty, and AI assistant features.
 *
 * For any route that is NOT in the guest-allowed list, a request without a valid
 * Bearer token must receive a 401 Unauthorized response.
 */

import * as fc from 'fast-check';
import express from 'express';
import supertest from 'supertest';
import { createAuthMiddleware } from '../middleware/auth';
import { createErrorHandlerMiddleware } from '../middleware/errorHandler';
import type { GatewayConfig } from '../config';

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
  rateLimit: { windowMs: 900000, maxRequests: 1000 },
  cors: { origins: ['http://localhost:3000'] },
  jwt: { secret: 'test-secret', issuer: 'hardware-store' },
};

function createTestApp() {
  const app = express();
  app.use(createAuthMiddleware(testConfig));

  // Catch-all route that returns 200 if auth passes
  app.use((_req, res) => {
    res.status(200).json({ success: true });
  });

  app.use(createErrorHandlerMiddleware());
  return app;
}

/**
 * Routes that guests are restricted from accessing (require authentication).
 * These correspond to cart, checkout, loyalty, AI assistant, and other protected features.
 */
const RESTRICTED_ROUTES = [
  { method: 'GET' as const, path: '/cart' },
  { method: 'POST' as const, path: '/cart/items' },
  { method: 'PUT' as const, path: '/cart/items/123' },
  { method: 'DELETE' as const, path: '/cart/items/123' },
  { method: 'POST' as const, path: '/orders/checkout' },
  { method: 'GET' as const, path: '/orders' },
  { method: 'GET' as const, path: '/orders/abc-123' },
  { method: 'POST' as const, path: '/ai/vision/identify' },
  { method: 'POST' as const, path: '/ai/chat' },
  { method: 'POST' as const, path: '/ai/chat/materials-list' },
  { method: 'POST' as const, path: '/ai/repair-guide' },
  { method: 'GET' as const, path: '/loyalty/balance' },
  { method: 'GET' as const, path: '/deals' },
  { method: 'GET' as const, path: '/wishlist' },
  { method: 'POST' as const, path: '/wishlist' },
  { method: 'GET' as const, path: '/notifications/preferences' },
  { method: 'PUT' as const, path: '/notifications/preferences' },
  { method: 'GET' as const, path: '/navigation/route' },
];

/**
 * Routes that guests ARE allowed to access (no auth required).
 */
const GUEST_ALLOWED_ROUTES = [
  { method: 'GET' as const, path: '/products/search' },
  { method: 'GET' as const, path: '/products/barcode/1234567890' },
  { method: 'GET' as const, path: '/products/abc-123-def' },
  { method: 'GET' as const, path: '/promotions/active' },
  { method: 'POST' as const, path: '/auth/register/email' },
  { method: 'POST' as const, path: '/auth/oauth/google' },
  { method: 'GET' as const, path: '/health' },
];

async function makeRequest(
  app: express.Express,
  method: string,
  path: string,
  headers?: Record<string, string>
) {
  const request = supertest(app);
  let req;

  switch (method) {
    case 'GET':
      req = request.get(path);
      break;
    case 'POST':
      req = request.post(path);
      break;
    case 'PUT':
      req = request.put(path);
      break;
    case 'DELETE':
      req = request.delete(path);
      break;
    default:
      req = request.get(path);
  }

  if (headers) {
    for (const [key, value] of Object.entries(headers)) {
      req = req.set(key, value);
    }
  }

  return req;
}

describe('Property 2: Guest Access Restriction', () => {
  const app = createTestApp();

  it('should reject unauthenticated requests to all restricted routes with 401', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...RESTRICTED_ROUTES),
        async (route) => {
          const response = await makeRequest(app, route.method, route.path);
          expect(response.status).toBe(401);
          expect(response.body.error.code).toBe('UNAUTHORIZED');
        }
      ),
      { numRuns: RESTRICTED_ROUTES.length }
    );
  });

  it('should allow unauthenticated requests to guest-accessible routes', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...GUEST_ALLOWED_ROUTES),
        async (route) => {
          const response = await makeRequest(app, route.method, route.path);
          // Should NOT be 401 - guest access is allowed
          expect(response.status).not.toBe(401);
        }
      ),
      { numRuns: GUEST_ALLOWED_ROUTES.length }
    );
  });

  it('should reject requests with invalid tokens to restricted routes', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...RESTRICTED_ROUTES),
        fc.string({ minLength: 5, maxLength: 30 }),
        async (route, invalidToken) => {
          const response = await makeRequest(app, route.method, route.path, {
            Authorization: `Bearer ${invalidToken}`,
          });
          expect(response.status).toBe(401);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should still allow guest routes even with invalid tokens', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...GUEST_ALLOWED_ROUTES),
        fc.string({ minLength: 5, maxLength: 30 }),
        async (route, invalidToken) => {
          const response = await makeRequest(app, route.method, route.path, {
            Authorization: `Bearer ${invalidToken}`,
          });
          // Guest routes should still work even with bad tokens
          expect(response.status).not.toBe(401);
        }
      ),
      { numRuns: 30 }
    );
  });
});
