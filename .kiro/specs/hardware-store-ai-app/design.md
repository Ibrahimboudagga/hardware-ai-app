# Design Document: Hardware Store AI App

## Overview

The Hardware Store AI App is a comprehensive multi-platform system comprising three client applications (Customer Mobile App, Staff Mobile App, Admin Web Dashboard) backed by a unified microservices architecture. The system leverages AI for visual part identification, conversational shopping assistance, and intelligent business recommendations.

### Key Design Decisions

1. **Monorepo Structure**: All applications share a single repository with shared packages for types, utilities, and API contracts.
2. **API Gateway Pattern**: A single API gateway routes requests to domain-specific microservices, simplifying client integration and enabling centralized auth/rate-limiting.
3. **Event-Driven Architecture**: Domain events (order placed, stock updated, promotion activated) propagate via a message queue (Redis Pub/Sub) for loose coupling between services.
4. **Offline-First Mobile**: The Customer App uses a local SQLite cache with background sync for product catalog and guides.
5. **AI Abstraction Layer**: AI services are accessed through an abstraction layer allowing provider switching (OpenAI ↔ Gemini) without client changes.

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph Clients
        CA[Customer App<br/>React Native/Expo]
        SA[Staff App<br/>React Native/Expo]
        AD[Admin Dashboard<br/>React.js]
    end

    subgraph API Layer
        GW[API Gateway<br/>Express/FastAPI]
        WS[WebSocket Server<br/>Socket.io]
    end

    subgraph Services
        AUTH[Auth Service]
        PROD[Product Service]
        INV[Inventory Service]
        ORD[Order Service]
        AI[AI Service]
        NAV[Navigation Service]
        LOY[Loyalty Service]
        NOTIF[Notification Service]
        I18N[i18n Service]
        ANALYTICS[Analytics Service]
    end

    subgraph Data Layer
        PG[(PostgreSQL)]
        RD[(Redis)]
        S3[(AWS S3)]
    end

    subgraph External
        OAI[OpenAI Vision API]
        GEM[Google Gemini]
        PUSH[FCM / APNs]
        PAY[Payment Gateway]
    end

    CA --> GW
    SA --> GW
    AD --> GW
    CA --> WS
    SA --> WS

    GW --> AUTH
    GW --> PROD
    GW --> INV
    GW --> ORD
    GW --> AI
    GW --> NAV
    GW --> LOY
    GW --> NOTIF
    GW --> I18N
    GW --> ANALYTICS

    AUTH --> PG
    AUTH --> RD
    PROD --> PG
    PROD --> S3
    INV --> PG
    INV --> RD
    ORD --> PG
    ORD --> RD
    AI --> OAI
    AI --> GEM
    AI --> PG
    LOY --> PG
    NAV --> PG
    NOTIF --> PUSH
    ANALYTICS --> PG
end
```

### Deployment Architecture

```mermaid
graph LR
    subgraph Production
        LB[Load Balancer<br/>AWS ALB]
        API1[API Instance 1]
        API2[API Instance 2]
        WS1[WebSocket Instance]
        WORKER[Background Worker]
    end

    subgraph Data
        PG_PRIMARY[(PostgreSQL Primary)]
        PG_REPLICA[(PostgreSQL Replica)]
        REDIS_CLUSTER[(Redis Cluster)]
        S3_BUCKET[(S3 Bucket)]
    end

    LB --> API1
    LB --> API2
    LB --> WS1
    API1 --> PG_PRIMARY
    API2 --> PG_PRIMARY
    PG_PRIMARY --> PG_REPLICA
    API1 --> REDIS_CLUSTER
    WORKER --> PG_PRIMARY
    WORKER --> REDIS_CLUSTER
```

### Technology Stack Details

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Mobile Apps | React Native (Expo SDK 50+) | Cross-platform iOS/Android |
| Admin Dashboard | React.js 18 + Vite | Web admin interface |
| API Gateway | Node.js + Express | Request routing, auth middleware |
| Backend Services | FastAPI (Python 3.11+) | AI services, analytics |
| Database | PostgreSQL 15 | Primary data store |
| Cache | Redis 7 | Sessions, caching, pub/sub |
| Object Storage | AWS S3 | Images, documents, exports |
| AI Vision | OpenAI Vision API / Google Gemini | Image recognition |
| AI Chat | OpenAI GPT-4 / Google Gemini | Conversational assistant |
| Auth | JWT + OAuth2 | Authentication/authorization |
| Push Notifications | Firebase Cloud Messaging | Mobile push |
| Real-time | Socket.io | Live chat, notifications |
| i18n | i18next + react-i18next | Translations, RTL |
| AR | Expo AR / ViroReact | Measurement tool |

## Components and Interfaces

### 1. API Gateway

The API Gateway is the single entry point for all client requests. It handles authentication verification, rate limiting, request routing, and response formatting.

```typescript
// gateway/src/routes/index.ts
interface GatewayConfig {
  services: {
    auth: string;       // http://auth-service:3001
    product: string;    // http://product-service:3002
    inventory: string;  // http://inventory-service:3003
    order: string;      // http://order-service:3004
    ai: string;         // http://ai-service:3005
    navigation: string; // http://navigation-service:3006
    loyalty: string;    // http://loyalty-service:3007
    notification: string; // http://notification-service:3008
    analytics: string;  // http://analytics-service:3009
  };
  rateLimit: {
    windowMs: number;   // 15 minutes
    maxRequests: number; // 100 per window
  };
}

// Middleware chain
type MiddlewareChain = [
  corsMiddleware,
  rateLimitMiddleware,
  authMiddleware,       // Validates JWT, attaches user context
  i18nMiddleware,       // Detects language from Accept-Language or user preference
  routeMiddleware       // Routes to appropriate service
];
```

### 2. Auth Service

```typescript
// auth-service/src/interfaces.ts
interface AuthService {
  // Registration
  registerWithEmail(data: EmailRegistration): Promise<AuthToken>;
  registerWithPhone(data: PhoneRegistration): Promise<VerificationPending>;
  verifyPhone(code: string, sessionId: string): Promise<AuthToken>;
  
  // OAuth
  authenticateGoogle(idToken: string): Promise<AuthToken>;
  authenticateApple(identityToken: string): Promise<AuthToken>;
  
  // Session
  refreshToken(refreshToken: string): Promise<AuthToken>;
  revokeToken(token: string): Promise<void>;
  
  // Staff
  authenticateStaff(credentials: StaffCredentials): Promise<AuthToken>;
  verifyPin(userId: string, pin: string): Promise<AuthToken>;
  
  // Profile
  updateProfile(userId: string, data: ProfileUpdate): Promise<UserProfile>;
  
  // Admin
  createUser(data: CreateUserRequest): Promise<User>;
  assignRole(userId: string, role: Role, storeId?: string): Promise<void>;
}

interface AuthToken {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: UserProfile;
}

interface UserProfile {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  role: Role;
  language: 'en' | 'ar' | 'fr';
  storeId?: string;
  tradeAccount?: TradeAccountInfo;
}

type Role = 'customer' | 'trade' | 'staff' | 'manager' | 'admin';
```

**API Endpoints:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | /auth/register/email | Email registration | None |
| POST | /auth/register/phone | Phone registration | None |
| POST | /auth/verify-phone | Verify phone code | None |
| POST | /auth/oauth/google | Google sign-in | None |
| POST | /auth/oauth/apple | Apple sign-in | None |
| POST | /auth/refresh | Refresh token | Refresh token |
| POST | /auth/staff/login | Staff login | None |
| POST | /auth/staff/pin | PIN re-auth | Session |
| PUT | /auth/profile | Update profile | Customer+ |
| POST | /admin/users | Create user | Admin |
| PUT | /admin/users/:id/role | Assign role | Admin |

### 3. Product Service

```typescript
// product-service/src/interfaces.ts
interface ProductService {
  // Search
  search(query: SearchQuery): Promise<PaginatedResult<ProductSummary>>;
  semanticSearch(text: string, filters?: SearchFilters): Promise<ProductSummary[]>;
  getByBarcode(barcode: string): Promise<Product | null>;
  getById(productId: string): Promise<Product>;
  
  // CRUD (Admin)
  create(data: CreateProductRequest): Promise<Product>;
  update(productId: string, data: UpdateProductRequest): Promise<Product>;
  delete(productId: string): Promise<void>;
  bulkImport(file: Buffer, format: 'csv' | 'xlsx'): Promise<ImportResult>;
  bulkExport(filters?: SearchFilters, format: 'csv' | 'xlsx'): Promise<Buffer>;
  
  // AI Descriptions
  generateDescription(specs: ProductSpecs): Promise<MultilingualText>;
}

interface SearchQuery {
  text?: string;
  filters?: SearchFilters;
  page: number;
  pageSize: number;
  storeId?: string;
  language: 'en' | 'ar' | 'fr';
}

interface SearchFilters {
  category?: string[];
  brand?: string[];
  priceMin?: number;
  priceMax?: number;
  inStock?: boolean;
  storeId?: string;
}

interface Product {
  id: string;
  sku: string;
  name: MultilingualText;
  description: MultilingualText;
  price: number;
  currency: string;
  images: string[];
  category: string;
  brand: string;
  specifications: Record<string, string>;
  aisleLocation: Record<string, string>; // storeId -> aisle
  stockLevels: Record<string, number>;   // storeId -> quantity
  relatedProducts: string[];
  barcode: string;
  createdAt: Date;
  updatedAt: Date;
}

interface MultilingualText {
  en: string;
  ar: string;
  fr: string;
}

interface ImportResult {
  totalRows: number;
  successCount: number;
  errorCount: number;
  errors: { row: number; field: string; message: string }[];
}
```

**API Endpoints:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | /products/search | Full-text + semantic search | None (guest OK) |
| GET | /products/:id | Get product details | None |
| GET | /products/barcode/:code | Lookup by barcode | None |
| POST | /products | Create product | Admin |
| PUT | /products/:id | Update product | Admin |
| DELETE | /products/:id | Delete product | Admin |
| POST | /products/import | Bulk import CSV/XLSX | Admin |
| GET | /products/export | Bulk export | Admin |
| POST | /products/:id/description/generate | AI description | Admin |

### 4. AI Service

```typescript
// ai-service/src/interfaces.ts
interface AIService {
  // Visual Identification
  identifyProduct(image: Buffer, storeId: string): Promise<VisualIdentificationResult>;
  
  // Chat Assistant
  chat(sessionId: string, message: string, context: ChatContext): Promise<ChatResponse>;
  generateMaterialsList(sessionId: string): Promise<MaterialsList>;
  generateRepairGuide(description: string, language: string): Promise<RepairGuide>;
  
  // Business Intelligence
  generateReorderPredictions(tradeAccountId: string): Promise<ReorderPrediction[]>;
  suggestPromotions(storeId: string): Promise<PromotionSuggestion[]>;
  generateProductDescription(specs: ProductSpecs, languages: string[]): Promise<MultilingualText>;
  
  // Receipt Parsing
  parseReceipt(image: Buffer): Promise<ReceiptData>;
}

interface VisualIdentificationResult {
  identified: boolean;
  confidence: number;
  product?: {
    name: string;
    category: string;
    compatibleSkus: string[];
    aisleLocation: string;
  };
  suggestions?: string[];
}

interface ChatContext {
  userId: string;
  language: 'en' | 'ar' | 'fr';
  storeId?: string;
  conversationHistory: ChatMessage[];
  cartContents?: CartItem[];
}

interface ChatResponse {
  message: string;
  type: 'text' | 'materials_list' | 'repair_guide' | 'clarification';
  materialsList?: MaterialsList;
  repairGuide?: RepairGuide;
}

interface MaterialsList {
  items: { productId: string; name: string; quantity: number; price: number }[];
  totalEstimate: number;
  projectGuide: string[];
}

interface RepairGuide {
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTime: string;
  steps: { stepNumber: number; instruction: string; imageUrl?: string; products?: string[] }[];
  requiredProducts: { productId: string; name: string; quantity: number }[];
}

interface ReceiptData {
  storeName: string;
  date: string;
  items: { description: string; quantity: number; price: number }[];
  total: number;
  tax: number;
}
```

**API Endpoints:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | /ai/vision/identify | Identify product from image | Customer |
| POST | /ai/chat | Send chat message | Customer |
| POST | /ai/chat/materials-list | Generate materials list | Customer |
| POST | /ai/repair-guide | Generate repair guide | Customer |
| POST | /ai/receipt/parse | Parse receipt image | Trade |
| GET | /ai/reorder-predictions/:accountId | Get reorder predictions | Trade |
| GET | /ai/promotion-suggestions/:storeId | Get promotion suggestions | Admin |
| GET | /admin/ai/logs | Get AI session logs | Admin |
| POST | /admin/ai/feedback | Flag AI recommendation | Admin |

### 5. Order Service

```typescript
// order-service/src/interfaces.ts
interface OrderService {
  // Cart
  getCart(userId: string): Promise<Cart>;
  addToCart(userId: string, item: CartItemInput): Promise<Cart>;
  updateCartItem(userId: string, itemId: string, quantity: number): Promise<Cart>;
  removeFromCart(userId: string, itemId: string): Promise<Cart>;
  clearCart(userId: string): Promise<void>;
  
  // Checkout
  checkout(userId: string, options: CheckoutOptions): Promise<Order>;
  processPayment(orderId: string, paymentMethod: PaymentMethod): Promise<PaymentResult>;
  
  // Order Management
  getOrder(orderId: string): Promise<Order>;
  getOrders(filters: OrderFilters): Promise<PaginatedResult<Order>>;
  updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order>;
  cancelOrder(orderId: string, reason: string): Promise<Order>;
  processRefund(orderId: string, items?: string[]): Promise<RefundResult>;
  
  // Bulk Orders (Trade)
  createBulkOrder(tradeAccountId: string, csvData: Buffer): Promise<BulkOrderResult>;
  generateInvoice(orderId: string): Promise<Buffer>; // PDF
  
  // Promotions
  createPromotion(data: CreatePromotionRequest): Promise<Promotion>;
  applyPromotion(cartId: string, code: string): Promise<Cart>;
  getActivePromotions(storeId: string): Promise<Promotion[]>;
}

interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  appliedPromotions: string[];
}

interface CartItem {
  id: string;
  productId: string;
  name: MultilingualText;
  price: number;
  quantity: number;
  imageUrl: string;
}

interface CheckoutOptions {
  fulfillment: 'click_collect' | 'delivery';
  storeId: string;
  deliveryAddress?: Address;
  paymentMethod: PaymentMethod;
  loyaltyPointsRedeem?: number;
}

type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'completed' | 'cancelled' | 'refunded';

type PaymentMethod = 'card' | 'cash_on_delivery' | 'store_credit';

interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  fulfillment: 'click_collect' | 'delivery';
  storeId: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  createdAt: Date;
  updatedAt: Date;
}
```

**API Endpoints:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | /cart | Get user cart | Customer |
| POST | /cart/items | Add to cart | Customer |
| PUT | /cart/items/:id | Update cart item | Customer |
| DELETE | /cart/items/:id | Remove from cart | Customer |
| POST | /orders/checkout | Create order | Customer |
| POST | /orders/:id/pay | Process payment | Customer |
| GET | /orders/:id | Get order | Customer+ |
| GET | /orders | List orders (filtered) | Staff+ |
| PUT | /orders/:id/status | Update order status | Staff+ |
| POST | /orders/:id/cancel | Cancel order | Customer+ |
| POST | /orders/:id/refund | Process refund | Admin |
| POST | /orders/bulk | Create bulk order | Trade |
| GET | /orders/:id/invoice | Generate invoice PDF | Trade+ |
| POST | /promotions | Create promotion | Admin |
| GET | /promotions/active | Get active promotions | None |

### 6. Inventory Service

```typescript
// inventory-service/src/interfaces.ts
interface InventoryService {
  // Stock Queries
  getStockLevel(productId: string, storeId: string): Promise<StockInfo>;
  getStockLevels(storeId: string, filters?: StockFilters): Promise<PaginatedResult<StockInfo>>;
  
  // Stock Adjustments
  adjustStock(data: StockAdjustment): Promise<StockInfo>;
  reserveStock(productId: string, storeId: string, quantity: number): Promise<Reservation>;
  releaseReservation(reservationId: string): Promise<void>;
  
  // Alerts
  getLowStockAlerts(storeId: string): Promise<StockAlert[]>;
  getOutOfStockAlerts(storeId: string): Promise<StockAlert[]>;
  configureThreshold(productId: string, storeId: string, threshold: number): Promise<void>;
}

interface StockInfo {
  productId: string;
  storeId: string;
  quantity: number;
  reserved: number;
  available: number;
  storageLocation: string;
  threshold: number;
  lastUpdated: Date;
}

interface StockAdjustment {
  productId: string;
  storeId: string;
  quantity: number; // positive for additions, negative for removals
  reason: 'received' | 'damaged' | 'returned' | 'sold' | 'correction';
  staffId: string;
  notes?: string;
}

interface StockAlert {
  productId: string;
  productName: string;
  storeId: string;
  currentLevel: number;
  threshold: number;
  type: 'low_stock' | 'out_of_stock';
  suggestedReorderQuantity: number;
}
```

### 7. Navigation Service

```typescript
// navigation-service/src/interfaces.ts
interface NavigationService {
  // Store Maps
  getStoreMap(storeId: string): Promise<StoreMap>;
  uploadStoreMap(storeId: string, mapData: StoreMapUpload): Promise<StoreMap>;
  updateStoreMap(storeId: string, mapData: Partial<StoreMapUpload>): Promise<StoreMap>;
  
  // Navigation
  getRoute(storeId: string, from: Position, toAisle: string): Promise<NavigationRoute>;
}

interface StoreMap {
  storeId: string;
  imageUrl: string;
  aisles: AisleInfo[];
  dimensions: { width: number; height: number };
  scale: number; // pixels per meter
}

interface AisleInfo {
  id: string;
  label: string;
  position: { x: number; y: number; width: number; height: number };
  categories: string[];
}

interface NavigationRoute {
  path: Position[];
  distance: number;
  estimatedTime: number; // seconds
  instructions: NavigationInstruction[];
}

interface NavigationInstruction {
  text: MultilingualText;
  direction: 'straight' | 'left' | 'right' | 'arrive';
  distance: number;
}
```

### 8. Loyalty Service

```typescript
// loyalty-service/src/interfaces.ts
interface LoyaltyService {
  // Points
  getBalance(userId: string): Promise<LoyaltyBalance>;
  awardPoints(userId: string, orderId: string, amount: number): Promise<LoyaltyBalance>;
  redeemPoints(userId: string, points: number): Promise<LoyaltyBalance>;
  adjustPoints(userId: string, points: number, reason: string, adminId: string): Promise<LoyaltyBalance>;
  
  // Deals
  getPersonalizedDeals(userId: string): Promise<Deal[]>;
  generateDeals(userId: string): Promise<Deal[]>;
  
  // Wishlist
  addToWishlist(userId: string, productId: string): Promise<void>;
  removeFromWishlist(userId: string, productId: string): Promise<void>;
  getWishlist(userId: string): Promise<WishlistItem[]>;
  checkRestockNotifications(productId: string, storeId: string): Promise<void>;
  
  // Price History
  getPriceHistory(productId: string, days?: number): Promise<PricePoint[]>;
}

interface LoyaltyBalance {
  userId: string;
  points: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  lifetimePoints: number;
  pointsToNextTier: number;
}

interface Deal {
  id: string;
  title: MultilingualText;
  description: MultilingualText;
  discountType: 'percentage' | 'fixed' | 'bundle';
  discountValue: number;
  productIds: string[];
  validFrom: Date;
  validTo: Date;
  personalized: boolean;
}
```

### 9. Notification Service

```typescript
// notification-service/src/interfaces.ts
interface NotificationService {
  // Push
  sendPush(userId: string, notification: PushNotification): Promise<void>;
  sendBulkPush(userIds: string[], notification: PushNotification): Promise<void>;
  
  // Preferences
  getPreferences(userId: string): Promise<NotificationPreferences>;
  updatePreferences(userId: string, prefs: Partial<NotificationPreferences>): Promise<NotificationPreferences>;
  
  // Device Registration
  registerDevice(userId: string, token: string, platform: 'ios' | 'android'): Promise<void>;
  unregisterDevice(userId: string, token: string): Promise<void>;
}

interface PushNotification {
  type: 'order_update' | 'deal' | 'restock' | 'support_reply' | 'trade_approval';
  title: MultilingualText;
  body: MultilingualText;
  data?: Record<string, string>;
}

interface NotificationPreferences {
  orderUpdates: boolean;
  deals: boolean;
  restockAlerts: boolean;
  supportMessages: boolean;
}
```

### 10. Analytics Service

```typescript
// analytics-service/src/interfaces.ts
interface AnalyticsService {
  // Sales
  getSalesReport(filters: ReportFilters): Promise<SalesReport>;
  getTopProducts(storeId: string, period: DateRange): Promise<ProductRanking[]>;
  getSlowMovingProducts(storeId: string, period: DateRange): Promise<ProductRanking[]>;
  
  // Customers
  getCustomerMetrics(storeId: string, period: DateRange): Promise<CustomerMetrics>;
  getAcquisitionReport(period: DateRange): Promise<AcquisitionReport>;
  
  // AI
  getAIAccuracyReport(period: DateRange): Promise<AIAccuracyReport>;
  getInventoryGapReport(storeId: string): Promise<InventoryGapReport>;
  
  // Export
  exportReport(reportType: string, filters: ReportFilters, format: 'pdf' | 'xlsx'): Promise<Buffer>;
}

interface ReportFilters {
  storeId?: string;
  dateFrom: Date;
  dateTo: Date;
  groupBy: 'day' | 'week' | 'month';
  category?: string;
  productId?: string;
}
```


## Data Models

### Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o| TRADE_ACCOUNT : has
    USER ||--o| LOYALTY_ACCOUNT : has
    USER ||--o{ WISHLIST_ITEM : has
    USER ||--o{ DEVICE_TOKEN : registers
    USER ||--o{ NOTIFICATION_PREFERENCE : configures
    USER ||--o{ AI_SESSION : initiates

    STORE_BRANCH ||--o{ STOCK_LEVEL : tracks
    STORE_BRANCH ||--o| STORE_MAP : has
    STORE_BRANCH ||--o{ DELIVERY_ZONE : configures
    STORE_BRANCH ||--o{ STAFF_ASSIGNMENT : employs

    PRODUCT ||--o{ STOCK_LEVEL : stocked_at
    PRODUCT ||--o{ ORDER_ITEM : included_in
    PRODUCT ||--o{ CART_ITEM : added_to
    PRODUCT ||--o{ PRICE_HISTORY : tracks
    PRODUCT ||--o{ PRODUCT_IMAGE : has
    PRODUCT }o--|| CATEGORY : belongs_to

    ORDER ||--|{ ORDER_ITEM : contains
    ORDER ||--o| PROMOTION_USAGE : applies

    PROMOTION ||--o{ PROMOTION_USAGE : used_in

    AI_SESSION ||--o{ AI_MESSAGE : contains
    AI_SESSION ||--o{ AI_FEEDBACK : receives

    CART ||--|{ CART_ITEM : contains
    USER ||--|| CART : owns
```

### Core Database Schema

```sql
-- Users & Authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'trade', 'staff', 'manager', 'admin')),
    language VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ar', 'fr')),
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    pin_hash VARCHAR(255), -- For staff quick re-auth
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    label VARCHAR(50), -- 'home', 'work', etc.
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE oauth_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(20) NOT NULL CHECK (provider IN ('google', 'apple')),
    provider_user_id VARCHAR(255) NOT NULL,
    UNIQUE(provider, provider_user_id)
);

CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    device_info VARCHAR(255),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trade Accounts
CREATE TABLE trade_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    tax_id VARCHAR(100),
    trade_license VARCHAR(255),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    approved_by UUID REFERENCES users(id),
    rejection_reason TEXT,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE expense_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trade_account_id UUID REFERENCES trade_accounts(id) ON DELETE CASCADE,
    receipt_image_url TEXT NOT NULL,
    store_name VARCHAR(255),
    date DATE,
    items JSONB, -- parsed receipt items
    total DECIMAL(10, 2),
    tax DECIMAL(10, 2),
    parsed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Store Branches
CREATE TABLE store_branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    hours JSONB, -- { "mon": { "open": "08:00", "close": "20:00" }, ... }
    is_active BOOLEAN DEFAULT true,
    supports_delivery BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE store_maps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID UNIQUE REFERENCES store_branches(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    width_px INTEGER NOT NULL,
    height_px INTEGER NOT NULL,
    scale_meters_per_px DECIMAL(10, 6),
    aisles JSONB NOT NULL, -- Array of { id, label, x, y, width, height, categories }
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE delivery_zones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES store_branches(id) ON DELETE CASCADE,
    zone_name VARCHAR(100) NOT NULL,
    polygon JSONB NOT NULL, -- GeoJSON polygon
    delivery_fee DECIMAL(10, 2) NOT NULL,
    estimated_minutes INTEGER,
    is_active BOOLEAN DEFAULT true
);

CREATE TABLE staff_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    store_id UUID REFERENCES store_branches(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, store_id)
);

-- Products & Catalog
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name_en VARCHAR(255) NOT NULL,
    name_ar VARCHAR(255),
    name_fr VARCHAR(255),
    parent_id UUID REFERENCES categories(id),
    icon_url TEXT,
    sort_order INTEGER DEFAULT 0
);

CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(100) UNIQUE NOT NULL,
    barcode VARCHAR(100) UNIQUE,
    name_en VARCHAR(255) NOT NULL,
    name_ar VARCHAR(255),
    name_fr VARCHAR(255),
    description_en TEXT,
    description_ar TEXT,
    description_fr TEXT,
    price DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    category_id UUID REFERENCES categories(id),
    brand VARCHAR(100),
    specifications JSONB, -- { "weight": "2kg", "dimensions": "10x20x5cm" }
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    is_primary BOOLEAN DEFAULT false
);

CREATE TABLE product_aisle_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    store_id UUID REFERENCES store_branches(id) ON DELETE CASCADE,
    aisle VARCHAR(50) NOT NULL,
    shelf VARCHAR(50),
    UNIQUE(product_id, store_id)
);

-- Inventory
CREATE TABLE stock_levels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    store_id UUID REFERENCES store_branches(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 0,
    reserved INTEGER NOT NULL DEFAULT 0,
    threshold INTEGER NOT NULL DEFAULT 5,
    storage_location VARCHAR(100),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(product_id, store_id)
);

CREATE TABLE stock_adjustments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    store_id UUID REFERENCES store_branches(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL, -- positive or negative
    reason VARCHAR(20) NOT NULL CHECK (reason IN ('received', 'damaged', 'returned', 'sold', 'correction')),
    staff_id UUID REFERENCES users(id),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders & Cart
CREATE TABLE carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID REFERENCES carts(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    added_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(cart_id, product_id)
);

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    store_id UUID REFERENCES store_branches(id),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled', 'refunded')),
    fulfillment VARCHAR(20) NOT NULL CHECK (fulfillment IN ('click_collect', 'delivery')),
    delivery_address JSONB,
    subtotal DECIMAL(10, 2) NOT NULL,
    discount DECIMAL(10, 2) DEFAULT 0,
    delivery_fee DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(20) CHECK (payment_method IN ('card', 'cash_on_delivery', 'store_credit')),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
    loyalty_points_earned INTEGER DEFAULT 0,
    loyalty_points_redeemed INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    product_name VARCHAR(255) NOT NULL, -- snapshot at time of order
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL
);

-- Promotions
CREATE TABLE promotions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE,
    title_en VARCHAR(255) NOT NULL,
    title_ar VARCHAR(255),
    title_fr VARCHAR(255),
    description_en TEXT,
    description_ar TEXT,
    description_fr TEXT,
    type VARCHAR(20) NOT NULL CHECK (type IN ('percentage', 'fixed', 'bundle', 'flash_sale')),
    value DECIMAL(10, 2) NOT NULL,
    min_order_amount DECIMAL(10, 2),
    max_discount DECIMAL(10, 2),
    applicable_products JSONB, -- null = all products, or array of product IDs
    applicable_categories JSONB,
    store_ids JSONB, -- null = all stores
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    max_uses INTEGER,
    current_uses INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE promotion_usages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    promotion_id UUID REFERENCES promotions(id),
    order_id UUID REFERENCES orders(id),
    user_id UUID REFERENCES users(id),
    discount_amount DECIMAL(10, 2) NOT NULL,
    used_at TIMESTAMPTZ DEFAULT NOW()
);

-- Loyalty
CREATE TABLE loyalty_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    points INTEGER NOT NULL DEFAULT 0,
    lifetime_points INTEGER NOT NULL DEFAULT 0,
    tier VARCHAR(20) DEFAULT 'bronze' CHECK (tier IN ('bronze', 'silver', 'gold', 'platinum')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE loyalty_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    loyalty_account_id UUID REFERENCES loyalty_accounts(id) ON DELETE CASCADE,
    points INTEGER NOT NULL, -- positive = earned, negative = redeemed
    type VARCHAR(20) NOT NULL CHECK (type IN ('earned', 'redeemed', 'adjustment', 'expired')),
    order_id UUID REFERENCES orders(id),
    reason TEXT,
    admin_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE wishlists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    notify_on_restock BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, product_id)
);

CREATE TABLE price_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    price DECIMAL(10, 2) NOT NULL,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI & Chat
CREATE TABLE ai_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('chat', 'vision', 'repair_guide')),
    language VARCHAR(5) DEFAULT 'en',
    store_id UUID REFERENCES store_branches(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    ended_at TIMESTAMPTZ
);

CREATE TABLE ai_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES ai_sessions(id) ON DELETE CASCADE,
    role VARCHAR(10) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    metadata JSONB, -- materials list, repair guide, etc.
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES ai_sessions(id),
    message_id UUID REFERENCES ai_messages(id),
    admin_id UUID REFERENCES users(id),
    feedback_type VARCHAR(20) CHECK (feedback_type IN ('incorrect', 'inappropriate', 'helpful')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_vision_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES ai_sessions(id),
    image_url TEXT NOT NULL,
    identified BOOLEAN NOT NULL,
    confidence DECIMAL(5, 4),
    matched_product_id UUID REFERENCES products(id),
    category VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications
CREATE TABLE device_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    platform VARCHAR(10) NOT NULL CHECK (platform IN ('ios', 'android')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, token)
);

CREATE TABLE notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    order_updates BOOLEAN DEFAULT true,
    deals BOOLEAN DEFAULT true,
    restock_alerts BOOLEAN DEFAULT true,
    support_messages BOOLEAN DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Support Chat
CREATE TABLE support_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES users(id),
    staff_id UUID REFERENCES users(id),
    store_id UUID REFERENCES store_branches(id),
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'assigned', 'escalated', 'closed')),
    escalated_to UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    closed_at TIMESTAMPTZ
);

CREATE TABLE support_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES support_sessions(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES users(id),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_brand ON products(brand);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_stock_levels_store ON stock_levels(store_id);
CREATE INDEX idx_stock_levels_product ON stock_levels(product_id);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_store ON orders(store_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at);
CREATE INDEX idx_ai_sessions_user ON ai_sessions(user_id);
CREATE INDEX idx_price_history_product ON price_history(product_id);
CREATE INDEX idx_loyalty_transactions_account ON loyalty_transactions(loyalty_account_id);

-- Full-text search
ALTER TABLE products ADD COLUMN search_vector tsvector;
CREATE INDEX idx_products_search ON products USING GIN(search_vector);

-- Trigger to update search vector
CREATE OR REPLACE FUNCTION update_product_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('english', COALESCE(NEW.name_en, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.description_en, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.brand, '')), 'C');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER product_search_vector_update
    BEFORE INSERT OR UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_product_search_vector();
```

### Redis Data Structures

```
# Session tokens
session:{userId}:{deviceId} -> { accessToken, refreshToken, expiresAt }

# Cart cache (for fast reads)
cart:{userId} -> JSON cart object

# Rate limiting
ratelimit:{ip}:{endpoint} -> counter (TTL: 15 min)

# Product cache
product:{productId} -> JSON product object (TTL: 5 min)
search:{queryHash} -> JSON search results (TTL: 2 min)

# Real-time stock (for high-traffic products)
stock:{productId}:{storeId} -> integer quantity

# AI session context
ai_session:{sessionId} -> JSON conversation history (TTL: 1 hour)

# Pub/Sub channels
channel:order_updates -> order status change events
channel:stock_alerts -> low stock / out of stock events
channel:support:{storeId} -> customer support messages
channel:notifications -> push notification dispatch
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Cart Total Invariant

*For any* cart state after any sequence of add, update, or remove operations, the cart total SHALL equal the sum of (price × quantity) for all items currently in the cart.

**Validates: Requirements 7.1, 7.2**

### Property 2: Guest Access Restriction

*For any* API endpoint that requires authentication (cart, checkout, loyalty, AI assistant), a request without a valid authentication token SHALL be rejected with a 401 or 403 status code.

**Validates: Requirements 1.6**

### Property 3: Profile Update Round-Trip

*For any* valid profile update (name, language, address), reading the profile after the update SHALL return the updated values.

**Validates: Requirements 1.7**

### Property 4: Search Filter Correctness

*For any* combination of product search filters (category, brand, price range, in-stock, store), every product in the result set SHALL satisfy ALL applied filters simultaneously.

**Validates: Requirements 4.2**

### Property 5: Barcode Lookup Correctness

*For any* product with a registered barcode, looking up that barcode SHALL return that exact product with matching SKU, name, and price.

**Validates: Requirements 4.4**

### Property 6: AR Material Quantity Calculation

*For any* surface with dimensions (width, height) and a material type with a known coverage rate, the computed required quantity SHALL equal ceil(area / coverage_rate).

**Validates: Requirements 5.2**

### Property 7: Stock Adjustment Consistency

*For any* stock adjustment of quantity Q applied to a product with current stock level S, the resulting stock level SHALL be S + Q, and a corresponding adjustment log entry SHALL be created with the correct timestamp and reason.

**Validates: Requirements 12.2**

### Property 8: Low-Stock Alert Generation

*For any* product where the current stock level falls below the configured threshold, the system SHALL generate a low-stock alert. For any product where stock reaches zero, an out-of-stock alert SHALL be generated.

**Validates: Requirements 12.3, 16.2, 16.3**

### Property 9: Click & Collect Stock Reservation

*For any* Click & Collect order with items of quantities Q1..Qn, the reserved stock for each corresponding product SHALL increase by the respective quantity Qi.

**Validates: Requirements 7.3**

### Property 10: Delivery Fee Zone Matching

*For any* delivery address that falls within a configured delivery zone, the calculated delivery fee SHALL equal that zone's configured fee.

**Validates: Requirements 7.4**

### Property 11: Loyalty Points Proportionality

*For any* completed purchase of amount A with a configured points rate R, the awarded loyalty points SHALL equal floor(A × R).

**Validates: Requirements 9.1**

### Property 12: Loyalty Points Adjustment Consistency

*For any* loyalty account with balance B and an administrator adjustment of P points, the resulting balance SHALL be B + P, and a transaction log SHALL be created.

**Validates: Requirements 18.3**

### Property 13: Role-Based Access Control

*For any* user with a given role (customer, trade, staff, manager, admin) and any API endpoint, access SHALL be granted if and only if the user's role includes the required permission for that endpoint.

**Validates: Requirements 11.3, 14.2**

### Property 14: Order Status Transition Validity

*For any* order in status S, only valid next statuses (as defined by the state machine) SHALL be accepted. Any attempt to transition to an invalid status SHALL be rejected.

**Validates: Requirements 17.2**

### Property 15: Refund Inventory Restoration

*For any* refunded order containing items with quantities Q1..Qn, the available inventory for each product SHALL increase by the respective quantity Qi.

**Validates: Requirements 17.3**

### Property 16: Order Filter Correctness

*For any* combination of order filters (status, date range, store, customer), every order in the result set SHALL match ALL applied filters.

**Validates: Requirements 17.1**

### Property 17: CSV Bulk Import Validation

*For any* CSV file with N valid product rows and M invalid rows, the import result SHALL report exactly N successful imports and M errors, with each error referencing its specific row number and validation failure.

**Validates: Requirements 15.2**

### Property 18: Product Export/Import Round-Trip

*For any* set of products exported to CSV, parsing that CSV SHALL produce product records equivalent to the original products (preserving SKU, name, price, category, and all fields).

**Validates: Requirements 15.3**

### Property 19: CSV Bulk Order Parsing

*For any* valid CSV file containing product SKUs and quantities, the parsed bulk order SHALL contain exactly those products with matching quantities.

**Validates: Requirements 10.3**

### Property 20: Invoice Total Consistency

*For any* order, the generated invoice SHALL have a total equal to the order total, and SHALL list all order items with correct quantities and prices.

**Validates: Requirements 10.6**

### Property 21: Promotion Discount Calculation

*For any* active promotion and any qualifying order, the applied discount SHALL be correctly calculated: percentage discounts as (order_subtotal × percentage / 100) capped at max_discount, and fixed discounts as the configured fixed amount.

**Validates: Requirements 20.2**

### Property 22: Materials List Cost Consistency

*For any* AI-generated materials list, the total estimated cost SHALL equal the sum of (quantity × price) for each item in the list.

**Validates: Requirements 3.2**

### Property 23: Navigation Route Validity

*For any* navigation route, the first waypoint SHALL be the customer's starting position and the last waypoint SHALL be at the target product's aisle location.

**Validates: Requirements 8.1**

### Property 24: AI Session Log Anonymization

*For any* AI session log displayed in the admin dashboard, the content SHALL NOT contain any personally identifiable information (email addresses, phone numbers, or full customer names).

**Validates: Requirements 22.1**

### Property 25: Translation Key Completeness

*For any* translation key registered in the i18n system, values SHALL exist for all three supported languages (en, ar, fr).

**Validates: Requirements 23.1**

### Property 26: Expired Token Rejection

*For any* JWT token that has passed its expiration time, requests to any protected endpoint using that token SHALL be rejected with a 401 status code.

**Validates: Requirements 25.4**

### Property 27: Order Status Notification Dispatch

*For any* order status transition, a push notification SHALL be dispatched to the order's customer (provided the customer has order_updates notifications enabled).

**Validates: Requirements 27.1, 27.4**

### Property 28: Notification Preference Enforcement

*For any* notification type that a customer has disabled in their preferences, no push notification of that type SHALL be delivered to that customer.

**Validates: Requirements 27.4**

### Property 29: Sales Report Total Consistency

*For any* sales report with applied filters, the reported revenue total SHALL equal the sum of all order totals matching those filters.

**Validates: Requirements 21.1**

### Property 30: Product Ranking Order

*For any* top-selling products report, the products SHALL be ordered by descending total sales volume within the specified period.

**Validates: Requirements 21.2**

### Property 31: Visual Search Accuracy Calculation

*For any* product category, the reported visual search accuracy rate SHALL equal the count of successful identifications divided by the total identification attempts for that category.

**Validates: Requirements 22.3**

### Property 32: Repair Guide Product Validity

*For any* AI-generated repair guide, every recommended product ID SHALL correspond to an existing product in the product catalog.

**Validates: Requirements 6.2**

### Property 33: Cached Data Integrity

*For any* product or guide cached for offline access, the cached version SHALL be byte-for-byte identical to the version retrieved from the server.

**Validates: Requirements 24.4**

## Error Handling

### Error Response Format

All API errors follow a consistent JSON structure:

```typescript
interface ErrorResponse {
  error: {
    code: string;          // Machine-readable error code (e.g., "PRODUCT_NOT_FOUND")
    message: string;       // Human-readable message in request language
    details?: Record<string, any>; // Additional context
    requestId: string;     // For tracing/debugging
  };
  status: number;          // HTTP status code
}
```

### Error Categories and Handling Strategy

| Category | HTTP Status | Strategy | Example |
|----------|-------------|----------|---------|
| Validation | 400 | Return field-level errors | Invalid email format |
| Authentication | 401 | Clear token, redirect to login | Expired JWT |
| Authorization | 403 | Show access denied message | Staff accessing admin |
| Not Found | 404 | Show friendly message + alternatives | Product not in catalog |
| Conflict | 409 | Show conflict details, suggest resolution | Duplicate email registration |
| Rate Limited | 429 | Show retry-after, queue request | Too many AI requests |
| Service Unavailable | 503 | Fallback to cached data, retry | AI service down |
| Internal Error | 500 | Log full trace, show generic message | Unexpected exception |

### Service-Specific Error Handling

**AI Service Failures:**
- Timeout (>5s): Return cached response if available, otherwise "Service temporarily unavailable"
- Vision identification failure: Return "No match found" with manual search fallback
- Chat rate limit: Queue message, notify user of delay

**Payment Failures:**
- Card declined: Show specific decline reason, allow retry with different method
- Gateway timeout: Hold order in "pending_payment" state, allow retry within 15 minutes
- Duplicate charge prevention: Idempotency keys on all payment requests

**Inventory Conflicts:**
- Stock depleted during checkout: Notify customer, offer alternatives or waitlist
- Concurrent stock adjustments: Optimistic locking with retry (max 3 attempts)
- Reservation expiry: Auto-release after 30 minutes, notify customer

**Offline/Network Errors (Mobile):**
- Queue mutations (cart changes, support messages) for sync when online
- Show stale data with "Last updated X minutes ago" indicator
- Prevent checkout/payment when offline

### Circuit Breaker Pattern

```typescript
interface CircuitBreakerConfig {
  failureThreshold: number;    // 5 failures
  recoveryTimeout: number;     // 30 seconds
  monitoringWindow: number;    // 60 seconds
}

// Applied to: AI Service, Payment Gateway, Push Notification Service
```

### Retry Strategy

```typescript
interface RetryConfig {
  maxRetries: number;          // 3
  baseDelay: number;           // 1000ms
  maxDelay: number;            // 10000ms
  backoffMultiplier: number;   // 2 (exponential backoff)
  retryableStatuses: number[]; // [408, 429, 500, 502, 503, 504]
}
```

## Testing Strategy

### Testing Pyramid

```
         /  E2E Tests  \          (5%)  - Critical user journeys
        / Integration    \        (25%) - Service interactions, DB, external APIs
       / Property-Based    \      (20%) - Universal properties (100+ iterations)
      / Unit Tests           \    (50%) - Business logic, utilities, validators
```

### Unit Tests

**Framework:** Jest (Node.js services) + pytest (Python AI service)

Focus areas:
- Cart calculation logic (add, remove, update, totals, discounts)
- Loyalty points calculation and tier progression
- Order status state machine transitions
- Inventory adjustment logic
- Promotion eligibility and discount calculation
- Input validation (registration, product creation, CSV parsing)
- i18n key resolution and RTL detection
- Navigation route calculation
- AR measurement quantity formulas

### Property-Based Tests

**Framework:** fast-check (TypeScript/JavaScript)

**Configuration:** Minimum 100 iterations per property test.

Each property test references its design document property with the tag format:
**Feature: hardware-store-ai-app, Property {number}: {property_text}**

Properties to implement:
1. Cart total invariant (Property 1)
2. Search filter correctness (Property 4)
3. Stock adjustment consistency (Property 7)
4. Low-stock alert generation (Property 8)
5. Loyalty points proportionality (Property 11)
6. Order status transition validity (Property 14)
7. CSV import validation (Property 17)
8. Product export/import round-trip (Property 18)
9. Promotion discount calculation (Property 21)
10. Role-based access control (Property 13)
11. Expired token rejection (Property 26)
12. Notification preference enforcement (Property 28)
13. Sales report total consistency (Property 29)
14. AR material quantity calculation (Property 6)

### Integration Tests

**Framework:** Supertest (API) + Testcontainers (PostgreSQL, Redis)

Focus areas:
- Auth flows (registration, OAuth, token refresh, PIN re-auth)
- AI service integration (mocked OpenAI/Gemini responses)
- Payment gateway integration (mocked)
- Push notification delivery (mocked FCM)
- WebSocket real-time messaging (support chat)
- File upload/download (S3 mocked with localstack)
- Database migrations and schema integrity

### End-to-End Tests

**Framework:** Detox (React Native mobile) + Cypress (Admin Dashboard)

Critical user journeys:
- Customer: Browse → Search → Add to Cart → Checkout → Order confirmation
- Customer: Photo → AI Identification → Navigate to Aisle → Purchase
- Staff: Login → Scan Barcode → Adjust Stock → View Alert
- Admin: Login → Create Product → Set Promotion → View Analytics
- Trade: Login → Upload CSV → Bulk Order → Generate Invoice

### Performance Tests

**Framework:** k6

- Product search: < 1.5s at p95 under 1000 concurrent users
- AI chat response: < 5s at p95
- Cart operations: < 500ms at p95
- Page load (mobile): < 3s on 3G network

### Security Tests

- OWASP ZAP automated scan on all API endpoints
- JWT token manipulation tests (expired, tampered, missing claims)
- SQL injection attempts on search and filter endpoints
- Rate limiting verification under load
- HTTPS enforcement verification
