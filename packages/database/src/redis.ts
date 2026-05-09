import Redis from 'ioredis';

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
  /** Key prefix for namespacing. Default: 'hw:' */
  keyPrefix?: string;
  /** Maximum number of reconnection attempts. Default: 10 */
  maxRetriesPerRequest?: number;
}

let redisClient: Redis | null = null;

/**
 * Creates a Redis client with connection configuration for the hardware store app.
 * Used for caching, sessions, pub/sub, and rate limiting.
 */
export function createRedisClient(config: RedisConfig): Redis {
  if (redisClient) {
    return redisClient;
  }

  redisClient = new Redis({
    host: config.host,
    port: config.port,
    password: config.password,
    db: config.db ?? 0,
    keyPrefix: config.keyPrefix ?? 'hw:',
    maxRetriesPerRequest: config.maxRetriesPerRequest ?? 10,
    retryStrategy(times: number) {
      const delay = Math.min(times * 200, 5000);
      return delay;
    },
    lazyConnect: true,
  });

  redisClient.on('error', (err) => {
    console.error('Redis client error:', err.message);
  });

  redisClient.on('connect', () => {
    console.debug('Redis client connected');
  });

  return redisClient;
}

/**
 * Returns the existing Redis client instance. Throws if not created.
 */
export function getRedisClient(): Redis {
  if (!redisClient) {
    throw new Error(
      'Redis client has not been initialized. Call createRedisClient() first.'
    );
  }
  return redisClient;
}

/**
 * Gracefully closes the Redis connection.
 */
export async function closeRedisClient(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}

/**
 * Creates a Redis client from environment variables.
 * Expected env vars: REDIS_HOST, REDIS_PORT, REDIS_PASSWORD, REDIS_DB
 */
export function createRedisClientFromEnv(): Redis {
  return createRedisClient({
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB ?? '0', 10),
  });
}
