/**
 * Rate limiting middleware
 * Limits requests to 100 per 15 minutes per IP
 */

import rateLimit from 'express-rate-limit';
import type { GatewayConfig } from '../config.js';

export function createRateLimitMiddleware(config: GatewayConfig) {
  return rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests, please try again later.',
      },
      statusCode: 429,
      timestamp: new Date().toISOString(),
    },
    keyGenerator: (req) => {
      return req.ip || req.socket.remoteAddress || 'unknown';
    },
  });
}
