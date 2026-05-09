/**
 * Auth Service configuration
 */

export interface AuthConfig {
  port: number;
  database: {
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
  };
  jwt: {
    secret: string;
    issuer: string;
    accessTokenExpiry: string;
    refreshTokenExpiry: string;
  };
  bcrypt: {
    saltRounds: number;
  };
  verification: {
    codeLength: number;
    codeExpirySeconds: number;
  };
}

export function loadConfig(): AuthConfig {
  return {
    port: parseInt(process.env.AUTH_PORT || '3001', 10),
    database: {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      database: process.env.DB_NAME || 'hardware_store',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
    },
    jwt: {
      secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
      issuer: process.env.JWT_ISSUER || 'hardware-store',
      accessTokenExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
      refreshTokenExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
    },
    bcrypt: {
      saltRounds: parseInt(process.env.BCRYPT_ROUNDS || '12', 10),
    },
    verification: {
      codeLength: 6,
      codeExpirySeconds: 300, // 5 minutes
    },
  };
}
