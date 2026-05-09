/**
 * Product Service configuration
 */

export interface ProductConfig {
  port: number;
  database: {
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
  };
  s3: {
    endpoint: string;
    bucket: string;
    region: string;
  };
  search: {
    maxPageSize: number;
    defaultPageSize: number;
  };
}

export function loadConfig(): ProductConfig {
  return {
    port: parseInt(process.env.PRODUCT_PORT || '3002', 10),
    database: {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      database: process.env.DB_NAME || 'hardware_store',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
    },
    s3: {
      endpoint: process.env.S3_ENDPOINT || 'http://localhost:4566',
      bucket: process.env.S3_BUCKET || 'hardware-store-images',
      region: process.env.S3_REGION || 'us-east-1',
    },
    search: {
      maxPageSize: 100,
      defaultPageSize: 20,
    },
  };
}
