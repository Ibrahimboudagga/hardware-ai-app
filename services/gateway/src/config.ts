/**
 * Gateway configuration
 */

export interface GatewayConfig {
  port: number;
  services: {
    auth: string;
    product: string;
    inventory: string;
    order: string;
    ai: string;
    navigation: string;
    loyalty: string;
    notification: string;
    analytics: string;
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };
  cors: {
    origins: string[];
  };
  jwt: {
    secret: string;
    issuer: string;
  };
}

export function loadConfig(): GatewayConfig {
  return {
    port: parseInt(process.env.GATEWAY_PORT || '3000', 10),
    services: {
      auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
      product: process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002',
      inventory: process.env.INVENTORY_SERVICE_URL || 'http://localhost:3003',
      order: process.env.ORDER_SERVICE_URL || 'http://localhost:3004',
      ai: process.env.AI_SERVICE_URL || 'http://localhost:3005',
      navigation: process.env.NAVIGATION_SERVICE_URL || 'http://localhost:3006',
      loyalty: process.env.LOYALTY_SERVICE_URL || 'http://localhost:3007',
      notification: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3008',
      analytics: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:3009',
    },
    rateLimit: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
      maxRequests: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
    },
    cors: {
      origins: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:5173').split(','),
    },
    jwt: {
      secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
      issuer: process.env.JWT_ISSUER || 'hardware-store',
    },
  };
}
