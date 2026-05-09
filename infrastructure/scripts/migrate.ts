/**
 * Database migration runner script.
 * Usage:
 *   npx ts-node infrastructure/scripts/migrate.ts
 *   npx ts-node infrastructure/scripts/migrate.ts --seed
 */
import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

const DB_CONFIG = {
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  database: process.env.DB_NAME ?? 'hardware_store_dev',
  user: process.env.DB_USER ?? 'hardware_store',
  password: process.env.DB_PASSWORD ?? 'dev_password',
};

async function runMigrations(pool: Pool): Promise<void> {
  // Ensure migrations tracking table exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  const { rows: applied } = await pool.query(
    'SELECT filename FROM schema_migrations ORDER BY filename'
  );
  const appliedSet = new Set(applied.map((r) => r.filename));

  const migrationsDir = path.resolve(__dirname, '../migrations');
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  let count = 0;
  for (const file of files) {
    if (appliedSet.has(file)) {
      console.log(`  Skipping (already applied): ${file}`);
      continue;
    }

    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, 'utf-8');

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query(
        'INSERT INTO schema_migrations (filename) VALUES ($1)',
        [file]
      );
      await client.query('COMMIT');
      console.log(`  Applied: ${file}`);
      count++;
    } catch (err) {
      await client.query('ROLLBACK');
      console.error(`  FAILED: ${file}`);
      throw err;
    } finally {
      client.release();
    }
  }

  console.log(
    count > 0
      ? `\n✓ Applied ${count} migration(s).`
      : '\n✓ Database is up to date.'
  );
}

async function runSeeds(pool: Pool): Promise<void> {
  const seedsDir = path.resolve(__dirname, '../seeds');
  const files = fs
    .readdirSync(seedsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const filePath = path.join(seedsDir, file);
    const sql = fs.readFileSync(filePath, 'utf-8');

    try {
      await pool.query(sql);
      console.log(`  Seeded: ${file}`);
    } catch (err) {
      console.error(`  FAILED to seed: ${file}`);
      throw err;
    }
  }

  console.log(`\n✓ Applied ${files.length} seed file(s).`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const shouldSeed = args.includes('--seed');

  console.log('Connecting to database...');
  const pool = new Pool(DB_CONFIG);

  try {
    await pool.query('SELECT 1');
    console.log('Connected successfully.\n');

    console.log('Running migrations...');
    await runMigrations(pool);

    if (shouldSeed) {
      console.log('\nRunning seed data...');
      await runSeeds(pool);
    }
  } catch (err) {
    console.error('\nError:', err instanceof Error ? err.message : err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
