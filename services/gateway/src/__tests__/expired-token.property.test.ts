/**
 * Property Test: Expired Token Rejection
 * Validates: Requirements 25.4
 *
 * Property 26: When a user session token expires, the Auth_Service SHALL require
 * re-authentication before granting access to protected resources.
 *
 * For any protected route, a request with an expired JWT token must receive a 401
 * response with a TOKEN_EXPIRED error code.
 */

import * as fc from 'fast-check';
import express from 'express';
import supertest from 'supertest';
import jwt from 'jsonwebtoken';
import { createAuthMiddleware } from '../middleware/auth';
import { createErrorHandlerMiddleware } from '../middleware/errorHandler';
import type { GatewayConfig } from '../config';
import type { Role, Language } from '@hardware-store/shared-types';

const JWT_SECRET = 'test-secret-for-expired-tokens';
const JWT_ISSUER = 'hardware-store';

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
  jwt: { secret: JWT_SECRET, issuer: JWT_ISSUER },
};

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use(createAuthMiddleware(testConfig));

  app.use((_req, res) => {
    res.status(200).json({ success: true });
  });

  app.use(createErrorHandlerMiddleware());
  return app;
}

/** Generate an expired JWT token */
function generateExpiredToken(payload: {
  id: string;
  name: string;
  role: Role;
  language: Language;
}): string {
  return jwt.sign(payload, JWT_SECRET, {
    issuer: JWT_ISSUER,
    expiresIn: '-1s', // Already expired
  });
}

/** Generate a valid (non-expired) JWT token */
function generateValidToken(payload: {
  id: string;
  name: string;
  role: Role;
  language: Language;
}): string {
  return jwt.sign(payload, JWT_SECRET, {
    issuer: JWT_ISSUER,
    expiresIn: '1h',
  });
}

const PROTECTED_ROUTES = [
  { method: 'GET' as const, path: '/cart' },
  { method: 'POST' as const, path: '/cart/items' },
  { method: 'POST' as const, path: '/orders/checkout' },
  { method: 'GET' as const, path: '/orders' },
  { method: 'POST' as const, path: '/ai/vision/identify' },
  { method: 'POST' as const, path: '/ai/chat' },
  { method: 'GET' as const, path: '/loyalty/balance' },
  { method: 'GET' as const, path: '/wishlist' },
  { method: 'GET' as const, path: '/notifications/preferences' },
];

const roleArb = fc.constantFrom<Role>('customer', 'trade', 'staff', 'manager', 'admin');
const languageArb = fc.constantFrom<Language>('en', 'ar', 'fr');

describe('Property 26: Expired Token Rejection', () => {
  const app = createTestApp();

  it('should reject expired tokens on protected routes with TOKEN_EXPIRED error', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...PROTECTED_ROUTES),
        fc.uuid(),
        fc.string({ minLength: 1, maxLength: 50 }),
        roleArb,
        languageArb,
        async (route, userId, name, role, language) => {
          const expiredToken = generateExpiredToken({
            id: userId,
            name,
            role,
            language,
          });

          const request = supertest(app);
          let response;

          switch (route.method) {
            case 'GET':
              response = await request
                .get(route.path)
                .set('Authorization', `Bearer ${expiredToken}`);
              break;
            case 'POST':
              response = await request
                .post(route.path)
                .set('Authorization', `Bearer ${expiredToken}`)
                .send({});
              break;
            case 'PUT':
              response = await request
                .put(route.path)
                .set('Authorization', `Bearer ${expiredToken}`)
                .send({});
              break;
            case 'DELETE':
              response = await request
                .delete(route.path)
                .set('Authorization', `Bearer ${expiredToken}`);
              break;
          }

          expect(response.status).toBe(401);
          expect(response.body.error.code).toBe('TOKEN_EXPIRED');
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should accept valid (non-expired) tokens on protected routes', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...PROTECTED_ROUTES),
        fc.uuid(),
        fc.string({ minLength: 1, maxLength: 50 }),
        roleArb,
        languageArb,
        async (route, userId, name, role, language) => {
          const validToken = generateValidToken({
            id: userId,
            name,
            role,
            language,
          });

          const request = supertest(app);
          let response;

          switch (route.method) {
            case 'GET':
              response = await request
                .get(route.path)
                .set('Authorization', `Bearer ${validToken}`);
              break;
            case 'POST':
              response = await request
                .post(route.path)
                .set('Authorization', `Bearer ${validToken}`)
                .send({});
              break;
            case 'PUT':
              response = await request
                .put(route.path)
                .set('Authorization', `Bearer ${validToken}`)
                .send({});
              break;
            case 'DELETE':
              response = await request
                .delete(route.path)
                .set('Authorization', `Bearer ${validToken}`);
              break;
          }

          // Valid tokens should be accepted (200 from our catch-all)
          expect(response.status).toBe(200);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should distinguish between expired and invalid tokens', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...PROTECTED_ROUTES),
        fc.uuid(),
        roleArb,
        languageArb,
        async (route, userId, role, language) => {
          // Token signed with wrong secret (invalid, not expired)
          const wrongSecretToken = jwt.sign(
            { id: userId, name: 'Test', role, language },
            'wrong-secret',
            { issuer: JWT_ISSUER, expiresIn: '1h' }
          );

          const request = supertest(app);
          let response;

          switch (route.method) {
            case 'GET':
              response = await request
                .get(route.path)
                .set('Authorization', `Bearer ${wrongSecretToken}`);
              break;
            case 'POST':
              response = await request
                .post(route.path)
                .set('Authorization', `Bearer ${wrongSecretToken}`)
                .send({});
              break;
            case 'PUT':
              response = await request
                .put(route.path)
                .set('Authorization', `Bearer ${wrongSecretToken}`)
                .send({});
              break;
            case 'DELETE':
              response = await request
                .delete(route.path)
                .set('Authorization', `Bearer ${wrongSecretToken}`);
              break;
          }

          // Invalid (not expired) tokens should get UNAUTHORIZED, not TOKEN_EXPIRED
          expect(response.status).toBe(401);
          expect(response.body.error.code).toBe('UNAUTHORIZED');
        }
      ),
      { numRuns: 30 }
    );
  });
});
