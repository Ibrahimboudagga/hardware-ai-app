import { RedisContainer, StartedRedisContainer } from '@testcontainers/redis';
import Redis from 'ioredis';

export interface TestRedis {
  client: Redis;
  container: StartedRedisContainer;
  connectionUrl: string;
  host: string;
  port: number;
}

/**
 * Starts a Redis testcontainer and returns a connected ioredis client.
 * Use in beforeAll() hooks for integration tests.
 */
export async function setupTestRedis(): Promise<TestRedis> {
  const container = await new RedisContainer('redis:7-alpine').start();

  const host = container.getHost();
  const port = container.getMappedPort(6379);
  const connectionUrl = `redis://${host}:${port}`;

  const client = new Redis({ host, port });

  return { client, container, connectionUrl, host, port };
}

/**
 * Tears down the test Redis container and disconnects the client.
 * Use in afterAll() hooks for integration tests.
 */
export async function teardownTestRedis(testRedis: TestRedis): Promise<void> {
  await testRedis.client.quit();
  await testRedis.container.stop();
}
