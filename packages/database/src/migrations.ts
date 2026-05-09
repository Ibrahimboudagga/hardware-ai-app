import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Runs SQL migration files in order against the database.
 * Tracks applied migrations in a `schema_migrations` table.
 */
export async function runMigrations(
  pool: Pool,
  migrationsDir: string
): Promise<string[]> {
  // Ensure migrations tracking table exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  // Get already applied migrations
  const { rows: applied } = await pool.query(
    'SELECT filename FROM schema_migrations ORDER BY filename'
  );
  const appliedSet = new Set(applied.map((r) => r.filename));

  // Read migration files from directory
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const newlyApplied: string[] = [];

  for (const file of files) {
    if (appliedSet.has(file)) {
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
      newlyApplied.push(file);
      console.log(`Applied migration: ${file}`);
    } catch (err) {
      await client.query('ROLLBACK');
      throw new Error(
        `Failed to apply migration ${file}: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      client.release();
    }
  }

  if (newlyApplied.length === 0) {
    console.log('No new migrations to apply.');
  } else {
    console.log(`Applied ${newlyApplied.length} migration(s).`);
  }

  return newlyApplied;
}
