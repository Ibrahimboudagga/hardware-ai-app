import { Pool, PoolConfig } from 'pg';

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  /** Maximum number of clients in the pool. Default: 20 */
  maxConnections?: number;
  /** Number of milliseconds a client can sit idle before being closed. Default: 30000 */
  idleTimeoutMs?: number;
  /** Number of milliseconds to wait for a connection. Default: 10000 */
  connectionTimeoutMs?: number;
  /** SSL configuration */
  ssl?: boolean | { rejectUnauthorized: boolean };
}

let pool: Pool | null = null;

/**
 * Creates a PostgreSQL connection pool with sensible defaults for the hardware store app.
 * Uses connection pooling to efficiently manage database connections across requests.
 */
export function createPool(config: DatabaseConfig): Pool {
  if (pool) {
    return pool;
  }

  const poolConfig: PoolConfig = {
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    max: config.maxConnections ?? 20,
    idleTimeoutMillis: config.idleTimeoutMs ?? 30000,
    connectionTimeoutMillis: config.connectionTimeoutMs ?? 10000,
    ssl: config.ssl,
  };

  pool = new Pool(poolConfig);

  pool.on('error', (err) => {
    console.error('Unexpected error on idle database client', err);
  });

  pool.on('connect', () => {
    console.debug('New database client connected');
  });

  return pool;
}

/**
 * Returns the existing pool instance. Throws if pool has not been created.
 */
export function getPool(): Pool {
  if (!pool) {
    throw new Error(
      'Database pool has not been initialized. Call createPool() first.'
    );
  }
  return pool;
}

/**
 * Gracefully closes the connection pool.
 */
export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

/**
 * Creates a pool from environment variables.
 * Expected env vars: DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DB_MAX_CONNECTIONS, DB_SSL
 */
export function createPoolFromEnv(): Pool {
  return createPool({
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    database: process.env.DB_NAME ?? 'hardware_store_dev',
    user: process.env.DB_USER ?? 'hardware_store',
    password: process.env.DB_PASSWORD ?? 'dev_password',
    maxConnections: parseInt(process.env.DB_MAX_CONNECTIONS ?? '20', 10),
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });
}
