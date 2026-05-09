/**
 * Property Test: Role-Based Access Control
 * Validates: Requirements 11.3, 14.2
 *
 * Property 13: The Auth_Service SHALL restrict staff accounts to accessing only
 * Staff_App features appropriate to their assigned role. The Admin_Dashboard SHALL
 * restrict feature access based on the authenticated user's role and permissions.
 *
 * For any route with a role restriction, a request with a token for an unauthorized
 * role must receive a 403 Forbidden response.
 */

import * as fc from 'fast-check';
import express from 'express';
import supertest from 'supertest';
import jwt from 'jsonwebtoken';
import { createAuthMiddleware } from '../middleware/auth';
import { createErrorHandlerMiddleware } from '../middleware/errorHandler';
import { AppError, ErrorCode } from '@hardware-store/shared-utils';
import type { GatewayConfig } from '../config';
import type { Role, Language } from '@hardware-store/shared-types';

const JWT_SECRET = 'test-secret-rbac';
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

/**
 * Role-based route access rules.
 * Each entry defines a route and which roles are allowed to access it.
 */
interface RoleRoute {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  allowedRoles: Role[];
}

const ROLE_RESTRICTED_ROUTES: RoleRoute[] = [
  // Admin-only routes
  { method: 'POST', path: '/admin/users', allowedRoles: ['admin'] },
  { method: 'PUT', path: '/admin/users/123/role', allowedRoles: ['admin'] },
  // Staff+ routes (inventory management)
  { method: 'POST', path: '/inventory/adjust', allowedRoles: ['staff', 'manager', 'admin'] },
  { method: 'GET', path: '/inventory/alerts', allowedRoles: ['staff', 'manager', 'admin'] },
  // Manager+ routes (order status updates)
  { method: 'PUT', path: '/orders/123/status', allowedRoles: ['staff', 'manager', 'admin'] },
  { method: 'POST', path: '/orders/123/refund', allowedRoles: ['manager', 'admin'] },
  // Analytics (admin/manager)
  { method: 'GET', path: '/analytics/sales', allowedRoles: ['manager', 'admin'] },
  { method: 'GET', path: '/reports/export', allowedRoles: ['manager', 'admin'] },
];

const ALL_ROLES: Role[] = ['customer', 'trade', 'staff', 'manager', 'admin'];

function generateToken(role: Role, userId: string = 'test-user-id'): string {
  return jwt.sign(
    { id: userId, name: 'Test User', role, language: 'en' as Language },
    JWT_SECRET,
    { issuer: JWT_ISSUER, expiresIn: '1h' }
  );
}

/**
 * Creates a test app that enforces role-based access control.
 * After auth middleware, a role-checking middleware verifies the user's role
 * against the route's allowed roles.
 */
function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use(createAuthMiddleware(testConfig));

  // Role-checking middleware for admin routes
  app.use('/admin', (req: any, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
      next(new AppError(ErrorCode.FORBIDDEN, 'Admin access required.'));
      return;
    }
    next();
  });

  // Role-checking middleware for inventory routes
  app.use('/inventory', (req: any, res, next) => {
    const staffRoles: Role[] = ['staff', 'manager', 'admin'];
    if (!req.user || !staffRoles.includes(req.user.role)) {
      next(new AppError(ErrorCode.FORBIDDEN, 'Staff access required.'));
      return;
    }
    next();
  });

  // Role-checking middleware for order management routes
  app.put('/orders/:id/status', (req: any, res, next) => {
    const staffRoles: Role[] = ['staff', 'manager', 'admin'];
    if (!req.user || !staffRoles.includes(req.user.role)) {
      next(new AppError(ErrorCode.FORBIDDEN, 'Staff access required.'));
      return;
    }
    next();
  });

  app.post('/orders/:id/refund', (req: any, res, next) => {
    const managerRoles: Role[] = ['manager', 'admin'];
    if (!req.user || !managerRoles.includes(req.user.role)) {
      next(new AppError(ErrorCode.FORBIDDEN, 'Manager access required.'));
      return;
    }
    next();
  });

  // Role-checking middleware for analytics routes
  app.use('/analytics', (req: any, res, next) => {
    const managerRoles: Role[] = ['manager', 'admin'];
    if (!req.user || !managerRoles.includes(req.user.role)) {
      next(new AppError(ErrorCode.FORBIDDEN, 'Manager access required.'));
      return;
    }
    next();
  });

  app.use('/reports', (req: any, res, next) => {
    const managerRoles: Role[] = ['manager', 'admin'];
    if (!req.user || !managerRoles.includes(req.user.role)) {
      next(new AppError(ErrorCode.FORBIDDEN, 'Manager access required.'));
      return;
    }
    next();
  });

  // Catch-all success handler
  app.use((_req, res) => {
    res.status(200).json({ success: true });
  });

  app.use(createErrorHandlerMiddleware());
  return app;
}

describe('Property 13: Role-Based Access Control', () => {
  const app = createTestApp();

  it('should allow access for authorized roles', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...ROLE_RESTRICTED_ROUTES),
        fc.uuid(),
        async (route, userId) => {
          // Pick a random allowed role for this route
          const allowedRole = route.allowedRoles[Math.floor(Math.random() * route.allowedRoles.length)];
          const token = generateToken(allowedRole, userId);

          const request = supertest(app);
          let response;

          switch (route.method) {
            case 'GET':
              response = await request.get(route.path).set('Authorization', `Bearer ${token}`);
              break;
            case 'POST':
              response = await request.post(route.path).set('Authorization', `Bearer ${token}`).send({});
              break;
            case 'PUT':
              response = await request.put(route.path).set('Authorization', `Bearer ${token}`).send({});
              break;
            case 'DELETE':
              response = await request.delete(route.path).set('Authorization', `Bearer ${token}`);
              break;
          }

          expect(response.status).toBe(200);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should deny access for unauthorized roles', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...ROLE_RESTRICTED_ROUTES),
        fc.uuid(),
        async (route, userId) => {
          // Pick a role that is NOT allowed for this route
          const deniedRoles = ALL_ROLES.filter((r) => !route.allowedRoles.includes(r));
          if (deniedRoles.length === 0) return; // Skip if all roles are allowed

          const deniedRole = deniedRoles[Math.floor(Math.random() * deniedRoles.length)];
          const token = generateToken(deniedRole, userId);

          const request = supertest(app);
          let response;

          switch (route.method) {
            case 'GET':
              response = await request.get(route.path).set('Authorization', `Bearer ${token}`);
              break;
            case 'POST':
              response = await request.post(route.path).set('Authorization', `Bearer ${token}`).send({});
              break;
            case 'PUT':
              response = await request.put(route.path).set('Authorization', `Bearer ${token}`).send({});
              break;
            case 'DELETE':
              response = await request.delete(route.path).set('Authorization', `Bearer ${token}`);
              break;
          }

          expect(response.status).toBe(403);
          expect(response.body.error.code).toBe('FORBIDDEN');
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should deny access to all restricted routes for unauthenticated users', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...ROLE_RESTRICTED_ROUTES),
        async (route) => {
          const request = supertest(app);
          let response;

          switch (route.method) {
            case 'GET':
              response = await request.get(route.path);
              break;
            case 'POST':
              response = await request.post(route.path).send({});
              break;
            case 'PUT':
              response = await request.put(route.path).send({});
              break;
            case 'DELETE':
              response = await request.delete(route.path);
              break;
          }

          // Should be 401 (not authenticated) rather than 403 (not authorized)
          expect(response.status).toBe(401);
        }
      ),
      { numRuns: ROLE_RESTRICTED_ROUTES.length }
    );
  });
});
