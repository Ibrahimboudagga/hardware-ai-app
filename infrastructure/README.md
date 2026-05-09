# Infrastructure

## Quick Start

1. Start infrastructure services:
   ```bash
   npm run infra:up
   ```

2. Run database migrations:
   ```bash
   npm run db:migrate
   ```

3. Seed development data:
   ```bash
   npm run db:seed
   ```

## Services

| Service | Port | Description |
|---------|------|-------------|
| PostgreSQL 15 | 5432 | Primary database |
| Redis 7 | 6379 | Cache, sessions, pub/sub |
| LocalStack (S3) | 4566 | Object storage (images, documents) |

## Database

### Connection Details (Development)

- Host: `localhost`
- Port: `5432`
- Database: `hardware_store_dev`
- User: `hardware_store`
- Password: `dev_password`

### Migrations

Migration files are in `infrastructure/migrations/` and are numbered sequentially:

| File | Tables |
|------|--------|
| 001 | users, user_addresses, oauth_accounts, refresh_tokens |
| 002 | trade_accounts, expense_logs |
| 003 | store_branches, store_maps, delivery_zones, staff_assignments |
| 004 | categories, products, product_images, product_aisle_locations |
| 005 | stock_levels, stock_adjustments |
| 006 | carts, cart_items, orders, order_items |
| 007 | promotions, promotion_usages |
| 008 | loyalty_accounts, loyalty_transactions, wishlists, price_history |
| 009 | ai_sessions, ai_messages, ai_feedback, ai_vision_logs |
| 010 | notifications, notification_preferences, device_tokens |
| 011 | support_sessions, support_messages |

### Seed Data

Seed files in `infrastructure/seeds/` provide realistic test data:

- `001_seed_data.sql` - Users, addresses, store branches, trade accounts
- `002_seed_products.sql` - Categories, products, aisle locations, stock levels
- `003_seed_orders_and_loyalty.sql` - Orders, carts, promotions, loyalty, wishlists

### Test Users

| Email | Role | Password |
|-------|------|----------|
| admin@hardwarestore.com | admin | password123 |
| manager@hardwarestore.com | manager | password123 |
| staff@hardwarestore.com | staff | password123 |
| customer@example.com | customer | password123 |
| trade@contractor.com | trade | password123 |

## Commands

```bash
# Start all infrastructure
npm run infra:up

# Stop all infrastructure
npm run infra:down

# Reset (destroy volumes and restart)
npm run infra:reset

# Run migrations only
npm run db:migrate

# Run migrations + seed data
npm run db:seed
```

## Database Package

The `@hardware-store/database` package (`packages/database`) provides shared database utilities:

```typescript
import { createPool, getPool, closePool } from '@hardware-store/database';
import { createRedisClient, getRedisClient } from '@hardware-store/database';

// Initialize pool (call once at service startup)
createPool({
  host: 'localhost',
  port: 5432,
  database: 'hardware_store_dev',
  user: 'hardware_store',
  password: 'dev_password',
  maxConnections: 20,
});

// Use pool in request handlers
const pool = getPool();
const { rows } = await pool.query('SELECT * FROM products WHERE id = $1', [id]);

// Initialize Redis
createRedisClient({
  host: 'localhost',
  port: 6379,
});

const redis = getRedisClient();
await redis.set('key', 'value');
```
