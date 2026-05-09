/**
 * Product Service entry point.
 */

import { Pool } from 'pg';
import { createApp } from './app.js';
import { loadConfig } from './config.js';

const config = loadConfig();
const pool = new Pool({
  host: config.database.host,
  port: config.database.port,
  database: config.database.database,
  user: config.database.user,
  password: config.database.password,
  max: 20,
});

const { app } = createApp(pool, config);

app.listen(config.port, () => {
  console.log(`Product Service running on port ${config.port}`);
});

export { app };
