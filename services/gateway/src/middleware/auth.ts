/**
 * JWT Authentication middleware
 * Validates Bearer tokens and attaches user context to request.
 * Allows guest access for certain routes (product search, product details, barcode lookup, auth endpoints).
 */

import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { UserProfile } from '@hardware-store/shared-types';
import { AppError, ErrorCode } from '@hardware-store/shared-utils';
import type { GatewayConfig } from '../config.js';

export interface AuthenticatedRequest extends Request {
  user?: UserProfile;
  isGuest?: boolean;
}

/**
 * Routes that do not require authentication (guest-accessible)
 */
const GUEST_ROUTES: Array<{ method?: string; pattern: RegExp }> = [
  // Auth endpoints
  { pattern: /^\/auth\// },
  // Product search and details (guest browsing)
  { method: 'GET', pattern: /^\/products\/search/ },
  { method: 'GET', pattern: /^\/products\/barcode\// },
  { method: 'GET', pattern: /^\/products\/[^/]+$/ },
  // Active promotions (public)
  { method: 'GET', pattern: /^\/promotions\/active/ },
  // Health check
  { pattern: /^\/health/ },
];

function isGuestRoute(method: string, path: string): boolean {
  return GUEST_ROUTES.some((route) => {
    if (route.method && route.method !== method.toUpperCase()) {
      return false;
    }
    return route.pattern.test(path);
  });
}

export function createAuthMiddleware(config: GatewayConfig) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    const path = req.path;
    const method = req.method;

    // Allow guest access for certain routes
    if (isGuestRoute(method, path)) {
      // Still try to extract user if token is present (for personalization)
      const authHeader = req.headers.authorization;
      if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.slice(7);
        try {
          const decoded = jwt.verify(token, config.jwt.secret, {
            issuer: config.jwt.issuer,
          }) as UserProfile;
          req.user = decoded;
          req.isGuest = false;
        } catch {
          // Token invalid on guest route - proceed as guest
          req.isGuest = true;
        }
      } else {
        req.isGuest = true;
      }
      next();
      return;
    }

    // Protected routes require valid token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next(new AppError(ErrorCode.UNAUTHORIZED, 'Authentication required. Please provide a valid Bearer token.'));
      return;
    }

    const token = authHeader.slice(7);
    try {
      const decoded = jwt.verify(token, config.jwt.secret, {
        issuer: config.jwt.issuer,
      }) as UserProfile;
      req.user = decoded;
      req.isGuest = false;
      next();
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        next(new AppError(ErrorCode.TOKEN_EXPIRED, 'Token has expired. Please refresh your token.'));
      } else {
        next(new AppError(ErrorCode.UNAUTHORIZED, 'Invalid authentication token.'));
      }
    }
  };
}

export { isGuestRoute };
