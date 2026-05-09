/**
 * Express application setup for the API Gateway.
 * Wires all middleware and service proxy routes together.
 * Exported separately from server start for testing.
 */

import express from 'express';
import helmet from 'helmet';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { loadConfig, type GatewayConfig } from './config.js';
import { createCorsMiddleware } from './middleware/cors.js';
import { createRateLimitMiddleware } from './middleware/rateLimit.js';
import { createRequestLoggerMiddleware } from './middleware/requestLogger.js';
import { createAuthMiddleware } from './middleware/auth.js';
import { createI18nMiddleware } from './middleware/i18n.js';
import { createErrorHandlerMiddleware } from './middleware/errorHandler.js';

export function createApp(config?: GatewayConfig) {
  const cfg = config || loadConfig();
  const app = express();

  // Security headers
  app.use(helmet());

  // CORS
  app.use(createCorsMiddleware(cfg));

  // Rate limiting
  app.use(createRateLimitMiddleware(cfg));

  // Request logging
  app.use(createRequestLoggerMiddleware());

  // Body parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Health check (before auth so it's always accessible)
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // JWT Authentication
  app.use(createAuthMiddleware(cfg));

  // i18n language detection
  app.use(createI18nMiddleware());

  // Service proxy routes
  setupServiceRoutes(app, cfg);

  // Error handler (must be last)
  app.use(createErrorHandlerMiddleware());

  return app;
}

function setupServiceRoutes(app: express.Express, config: GatewayConfig) {
  const proxyOptions = {
    changeOrigin: true,
    timeout: 30000,
    proxyTimeout: 30000,
  };

  // Auth service
  app.use(
    '/auth',
    createProxyMiddleware({
      target: config.services.auth,
      ...proxyOptions,
    })
  );

  // Product service
  app.use(
    '/products',
    createProxyMiddleware({
      target: config.services.product,
      ...proxyOptions,
    })
  );

  // Inventory service
  app.use(
    '/inventory',
    createProxyMiddleware({
      target: config.services.inventory,
      ...proxyOptions,
    })
  );

  // Order service (handles cart, orders, promotions)
  app.use(
    ['/cart', '/orders', '/promotions'],
    createProxyMiddleware({
      target: config.services.order,
      ...proxyOptions,
    })
  );

  // AI service
  app.use(
    '/ai',
    createProxyMiddleware({
      target: config.services.ai,
      ...proxyOptions,
    })
  );

  // Navigation service
  app.use(
    '/navigation',
    createProxyMiddleware({
      target: config.services.navigation,
      ...proxyOptions,
    })
  );

  // Loyalty service (handles loyalty, wishlist, deals)
  app.use(
    ['/loyalty', '/wishlist', '/deals'],
    createProxyMiddleware({
      target: config.services.loyalty,
      ...proxyOptions,
    })
  );

  // Notification service
  app.use(
    '/notifications',
    createProxyMiddleware({
      target: config.services.notification,
      ...proxyOptions,
    })
  );

  // Analytics service (handles analytics, reports)
  app.use(
    ['/analytics', '/reports'],
    createProxyMiddleware({
      target: config.services.analytics,
      ...proxyOptions,
    })
  );

  // Admin routes proxy to respective services
  app.use(
    '/admin/users',
    createProxyMiddleware({
      target: config.services.auth,
      ...proxyOptions,
    })
  );

  app.use(
    '/admin/ai',
    createProxyMiddleware({
      target: config.services.ai,
      ...proxyOptions,
    })
  );
}
