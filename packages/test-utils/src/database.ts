import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

export interface TestDatabase {
  pool: Pool;
  container: StartedPostgreSqlContainer;
  connectionString: string;
}

/**
 * Starts a PostgreSQL testcontainer and applies migrations.
 * Use in beforeAll() hooks for integration tests.
 */
export async function setupTestDatabase(): Promise<TestDatabase> {
  const container = await new PostgreSqlContainer('postgres:15-alpine')
    .withDatabase('hardware_store_test')
    .withUsername('test')
    .withPassword('test')
    .start();

  const connectionString = container.getConnectionUri();

  const pool = new Pool({ connectionString });

  // Apply migrations from the infrastructure directory
  const migrationsDir = path.resolve(
    __dirname,
    '../../../infrastructure/migrations'
  );
  if (fs.existsSync(migrationsDir)) {
    const migrationFiles = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    for (const file of migrationFiles) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
      await pool.query(sql);
    }
  }

  return { pool, container, connectionString };
}

/**
 * Tears down the test database container and closes the pool.
 * Use in afterAll() hooks for integration tests.
 */
export async function teardownTestDatabase(testDb: TestDatabase): Promise<void> {
  await testDb.pool.end();
  await testDb.container.stop();
}
