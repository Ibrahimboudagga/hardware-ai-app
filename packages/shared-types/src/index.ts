// Auth types
export type {
  Role,
  Language,
  AuthToken,
  UserProfile,
  TradeAccountInfo,
  EmailRegistration,
  PhoneRegistration,
  VerificationPending,
  StaffCredentials,
  ProfileUpdate,
  CreateUserRequest,
  Address,
} from './auth.js';

// Product types
export type {
  MultilingualText,
  Product,
  ProductSummary,
  SearchQuery,
  SearchFilters,
  Category,
  ImportResult,
  ImportError,
  CreateProductRequest,
  UpdateProductRequest,
  ProductSpecs,
} from './product.js';

// Order types
export type {
  Cart,
  CartItem,
  CartItemInput,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  FulfillmentType,
  CheckoutOptions,
  Order,
  OrderItem,
  OrderFilters,
  PaymentResult,
  RefundResult,
  BulkOrderResult,
  Promotion,
  CreatePromotionRequest,
} from './order.js';

// Inventory types
export type {
  StockInfo,
  StockAdjustmentReason,
  StockAdjustment,
  StockAlertType,
  StockAlert,
  StockFilters,
  Reservation,
} from './inventory.js';

// AI types
export type {
  VisualIdentificationResult,
  ChatContext,
  ChatMessage,
  ChatResponseType,
  ChatResponse,
  MaterialsList,
  MaterialsListItem,
  RepairDifficulty,
  RepairGuide,
  RepairStep,
  RepairProduct,
  ReceiptData,
  ReceiptItem,
  ReorderPrediction,
  PromotionSuggestion,
  AISessionLog,
  AIFeedback,
} from './ai.js';

// Navigation types
export type {
  StoreMap,
  AisleInfo,
  Position,
  NavigationRoute,
  NavigationInstruction,
  StoreMapUpload,
} from './navigation.js';

// Loyalty types
export type {
  LoyaltyTier,
  LoyaltyBalance,
  Deal,
  WishlistItem,
  PricePoint,
} from './loyalty.js';

// Notification types
export type {
  NotificationType,
  DevicePlatform,
  PushNotification,
  NotificationPreferences,
  DeviceToken,
} from './notification.js';

// Analytics types
export type {
  ReportGroupBy,
  ReportFilters,
  DateRange,
  SalesReport,
  SalesDataPoint,
  ProductRanking,
  CustomerMetrics,
  AcquisitionReport,
  AcquisitionChannel,
  AIAccuracyReport,
  CategoryAccuracy,
  InventoryGapReport,
  InventoryGap,
} from './analytics.js';

// Common types
export type {
  PaginatedResult,
  PaginationParams,
  ErrorResponse,
  SuccessResponse,
  StoreBranch,
  DeliveryZone,
  GeoJsonPolygon,
} from './common.js';
