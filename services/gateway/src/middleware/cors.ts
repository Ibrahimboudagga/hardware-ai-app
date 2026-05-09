/**
 * CORS middleware configuration
 */

import cors from 'cors';
import type { GatewayConfig } from '../config.js';

export function createCorsMiddleware(config: GatewayConfig) {
  return cors({
    origin: config.cors.origins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept-Language', 'X-Request-ID'],
    exposedHeaders: ['X-Request-ID', 'X-RateLimit-Remaining'],
    credentials: true,
    maxAge: 86400, // 24 hours
  });
}
