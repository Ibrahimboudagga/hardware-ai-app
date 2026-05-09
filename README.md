# Hardware Store AI App

A cross-platform mobile and web application for hardware stores, powered by AI. The system provides visual part identification, conversational shopping assistance, in-store navigation, and intelligent business recommendations across three client applications backed by a microservices architecture.

## Overview

| Client | Technology | Purpose |
|--------|-----------|---------|
| Customer App | React Native (Expo) | Shopping, AI assistant, navigation |
| Staff App | React Native (Expo) | Inventory, support, order management |
| Admin Dashboard | React.js (Vite) | Store management, analytics, configuration |

The backend consists of 9 microservices communicating through an API Gateway, with PostgreSQL for persistence, Redis for caching/pub-sub, and S3 for object storage.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Clients                             │
│  Customer App    Staff App    Admin Dashboard            │
└──────────┬───────────┬──────────────┬───────────────────┘
           │           │              │
┌──────────▼───────────▼──────────────▼───────────────────┐
│                   API Gateway (:3000)                     │
│         CORS · Rate Limiting · JWT Auth · i18n           │
└──┬───┬───┬───┬───┬───┬───┬───┬───┬──────────────────────┘
   │   │   │   │   │   │   │   │   │
   ▼   ▼   ▼   ▼   ▼   ▼   ▼   ▼   ▼
 Auth Product Inventory Order AI Nav Loyalty Notif Analytics
:3001  :3002   :3003   :3004 :3005 :3006 :3007 :3008  :3009
   │     │       │       │                │
   ▼     ▼       ▼       ▼                ▼
┌──────────────────────────────────────────────────────────┐
│  PostgreSQL 15  │  Redis 7  │  S3 (LocalStack)           │
└──────────────────────────────────────────────────────────┘
```

## Tech Stack

- **Runtime**: Node.js 20+ (services), Python 3.11+ (AI service)
- **API Framework**: Express 5 (gateway + services), FastAPI (AI)
- **Database**: PostgreSQL 15 with full-text search
- **Cache/Pub-Sub**: Redis 7
- **Object Storage**: AWS S3 (LocalStack for development)
- **Auth**: JWT + OAuth2 (Google, Apple)
- **Testing**: Jest + fast-check (property-based testing) + Supertest
- **Monorepo**: npm workspaces
- **Linting**: ESLint + Prettier

## Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0
- Docker & Docker Compose
- Python 3.11+ (for AI service only)

## Getting Started

### 1. Clone and install dependencies

```bash
git clone <repository-url>
cd hardware-store-ai-app
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` if you need to customize any values. The defaults work with the Docker Compose setup.

### 3. Start infrastructure

```bash
npm run infra:up
```

This starts PostgreSQL, Redis, and LocalStack (S3) in Docker containers.

### 4. Run database migrations

```bash
npm run db:migrate
```

### 5. Seed development data (optional)

```bash
npm run db:seed
```

### 6. Start services

Each service can be started individually for development:

```bash
# In separate terminals:
cd services/gateway && npm run dev
cd services/auth && npm run dev
cd services/product && npm run dev
cd services/inventory && npm run dev
cd services/order && npm run dev
cd services/loyalty && npm run dev
cd services/navigation && npm run dev
cd services/notification && npm run dev
cd services/analytics && npm run dev
```

Or start the AI service (Python):

```bash
cd services/ai
pip install -r requirements.txt
uvicorn src:app --reload --port 3005
```

## Project Structure

```
hardware-store-ai-app/
├── apps/                          # Client applications
│   ├── customer/                  # Customer mobile app (React Native/Expo)
│   ├── staff/                     # Staff mobile app (React Native/Expo)
│   └── admin/                     # Admin web dashboard (React.js/Vite)
├── packages/                      # Shared packages
│   ├── shared-types/              # TypeScript interfaces and types
│   ├── shared-utils/              # Validation, formatting, error handling
│   ├── api-contracts/             # API route definitions and request/response types
│   ├── database/                  # Database connection and migration utilities
│   └── test-utils/                # Test helpers (Supertest, Testcontainers)
├── services/                      # Backend microservices
│   ├── gateway/                   # API Gateway (Express 5)
│   ├── auth/                      # Authentication & authorization
│   ├── product/                   # Product catalog & search
│   ├── inventory/                 # Stock management & alerts
│   ├── order/                     # Cart, checkout, orders, promotions
│   ├── ai/                        # AI vision & chat (FastAPI/Python)
│   ├── navigation/                # Store maps & route calculation
│   ├── loyalty/                   # Points, tiers, deals, wishlist
│   ├── notification/              # Push notifications & preferences
│   └── analytics/                 # Reports & business intelligence
├── infrastructure/                # Database & infrastructure
│   ├── migrations/                # SQL migration files
│   ├── seeds/                     # Development seed data
│   └── scripts/                   # Migration runner, LocalStack init
├── docker-compose.yml             # Local infrastructure
├── jest.config.base.js            # Shared Jest configuration
├── tsconfig.base.json             # Shared TypeScript configuration
└── package.json                   # Root workspace configuration
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm test` | Run all tests across all services |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run build` | Build all packages and services |
| `npm run lint` | Run ESLint across the project |
| `npm run lint:fix` | Auto-fix lint issues |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check formatting without modifying |
| `npm run infra:up` | Start Docker infrastructure |
| `npm run infra:down` | Stop Docker infrastructure |
| `npm run infra:reset` | Reset infrastructure (destroys data) |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed development data |
| `npm run clean` | Remove all build artifacts and node_modules |

## Testing

The project uses property-based testing with [fast-check](https://github.com/dubzzz/fast-check) to validate correctness properties. Each service has property tests that verify formal invariants.

```bash
# Run all tests
npm test

# Run tests for a specific service
npx jest --config services/gateway/jest.config.js

# Run a specific test file
npx jest --testPathPatterns="cart-total"

# Run with coverage
npm run test:coverage
```

### Property Tests

Property tests validate universal correctness properties:

| Property | Service | Validates |
|----------|---------|-----------|
| Cart Total Invariant | Order | total = Σ(price × qty) - discount |
| Guest Access Restriction | Gateway | Protected routes reject unauthenticated requests |
| Expired Token Rejection | Gateway | Expired JWTs return TOKEN_EXPIRED |
| Role-Based Access Control | Gateway | Unauthorized roles get 403 |
| Profile Update Round-Trip | Auth | Updates persist and return correctly |
| Search Filter Correctness | Product | Results match ALL applied filters |
| Barcode Lookup Correctness | Product | Exact match or not-found |
| CSV Import Validation | Product | Per-row error reporting |
| Export/Import Round-Trip | Product | Data preserved through CSV cycle |
| Stock Adjustment Consistency | Inventory | qty = initial + Σ(adjustments) |
| Low-Stock Alert Generation | Inventory | Alerts fire at threshold |
| Order Status Transitions | Order | Only valid state machine transitions |
| Promotion Discount Calculation | Order | Discount ≤ subtotal, respects caps |
| Loyalty Points Proportionality | Loyalty | points = floor(amount × rate) |
| Navigation Route Validity | Navigation | distance ≥ 0, ends at target |
| Notification Preferences | Notification | Disabled types are not sent |
| Sales Report Consistency | Analytics | total = Σ(entry revenues) |
| Product Ranking Order | Analytics | Sorted by quantity descending |

## API Endpoints

The API Gateway routes requests to backend services:

| Prefix | Service | Description |
|--------|---------|-------------|
| `/auth/*` | Auth | Registration, login, OAuth, profile |
| `/products/*` | Product | Search, CRUD, import/export |
| `/inventory/*` | Inventory | Stock levels, adjustments, alerts |
| `/cart/*`, `/orders/*`, `/promotions/*` | Order | Cart, checkout, order management |
| `/ai/*` | AI | Vision identification, chat, guides |
| `/navigation/*` | Navigation | Store maps, route calculation |
| `/loyalty/*`, `/wishlist/*`, `/deals/*` | Loyalty | Points, deals, wishlist |
| `/notifications/*` | Notification | Push notifications, preferences |
| `/analytics/*`, `/reports/*` | Analytics | Sales reports, metrics |
| `/admin/*` | Various | Admin-only operations |
| `/health` | Gateway | Health check |

## Internationalization

The app supports three languages with full RTL support:

- **English** (default)
- **Arabic** (RTL layout)
- **French**

Language is detected from the `Accept-Language` header or user profile preference.

## Environment Variables

See [`.env.example`](.env.example) for all available configuration options.

Key variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | localhost | PostgreSQL host |
| `DB_PORT` | 5432 | PostgreSQL port |
| `REDIS_HOST` | localhost | Redis host |
| `JWT_SECRET` | dev-secret... | JWT signing secret (change in production) |
| `GATEWAY_PORT` | 3000 | API Gateway port |

## License

Private - All rights reserved.
