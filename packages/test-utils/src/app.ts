import type { Express } from 'express';
import supertest, { SuperTest, Test } from 'supertest';

export interface TestApp {
  request: SuperTest<Test>;
}

/**
 * Creates a Supertest wrapper around an Express app for integration testing.
 * Use this to make HTTP requests against your Express app without starting a server.
 *
 * @example
 * ```ts
 * const { request } = createTestApp(app);
 * const response = await request.get('/api/products').expect(200);
 * ```
 */
export function createTestApp(app: Express): TestApp {
  const request = supertest(app) as unknown as SuperTest<Test>;
  return { request };
}
