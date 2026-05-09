// Auth contracts
export { AUTH_ROUTES } from './auth.js';
export type {
  RegisterEmailRequest,
  RegisterPhoneRequest,
  VerifyPhoneRequest,
  OAuthGoogleRequest,
  OAuthAppleRequest,
  RefreshTokenRequest,
  StaffLoginRequest,
  StaffPinRequest,
  UpdateProfileRequest,
  CreateUserApiRequest,
  AssignRoleRequest,
  RegisterEmailResponse,
  RegisterPhoneResponse,
  VerifyPhoneResponse,
  OAuthResponse,
  RefreshTokenResponse,
  StaffLoginResponse,
  StaffPinResponse,
  UpdateProfileResponse,
  CreateUserResponse,
  AssignRoleResponse,
} from './auth.js';

// Product contracts
export { PRODUCT_ROUTES } from './product.js';
export type {
  ProductSearchRequest,
  GetProductByIdRequest,
  GetProductByBarcodeRequest,
  CreateProductApiRequest,
  UpdateProductApiRequest,
  DeleteProductRequest,
  ImportProductsRequest,
  ExportProductsRequest,
  GenerateDescriptionRequest,
  ProductSearchResponse,
  GetProductResponse,
  CreateProductResponse,
  UpdateProductResponse,
  DeleteProductResponse,
  ImportProductsResponse,
  ExportProductsResponse,
  GenerateDescriptionResponse,
} from './product.js';

// Order contracts
export { ORDER_ROUTES } from './order.js';
export type {
  AddToCartRequest,
  UpdateCartItemRequest,
  RemoveCartItemRequest,
  CheckoutRequest,
  PayOrderRequest,
  GetOrderRequest,
  ListOrdersRequest,
  UpdateOrderStatusRequest,
  CancelOrderRequest,
  RefundOrderRequest,
  BulkOrderRequest,
  InvoiceRequest,
  CreatePromotionApiRequest,
  ApplyPromotionRequest,
  ActivePromotionsRequest,
  GetCartResponse,
  AddToCartResponse,
  UpdateCartItemResponse,
  RemoveCartItemResponse,
  CheckoutResponse,
  PayOrderResponse,
  GetOrderResponse,
  ListOrdersResponse,
  UpdateOrderStatusResponse,
  CancelOrderResponse,
  RefundOrderResponse,
  BulkOrderResponse,
  CreatePromotionResponse,
  ApplyPromotionResponse,
  ActivePromotionsResponse,
} from './order.js';

// Inventory contracts
export { INVENTORY_ROUTES } from './inventory.js';
export type {
  GetStockRequest,
  ListStockRequest,
  AdjustStockRequest,
  ReserveStockRequest,
  ReleaseReservationRequest,
  StockAlertsRequest,
  ConfigureThresholdRequest,
  GetStockResponse,
  ListStockResponse,
  AdjustStockResponse,
  ReserveStockResponse,
  ReleaseReservationResponse,
  StockAlertsResponse,
  ConfigureThresholdResponse,
} from './inventory.js';

// AI contracts
export { AI_ROUTES } from './ai.js';
export type {
  VisionIdentifyRequest,
  ChatRequest,
  MaterialsListRequest,
  RepairGuideRequest,
  ReceiptParseRequest,
  ReorderPredictionsRequest,
  PromotionSuggestionsRequest,
  AILogsRequest,
  AIFeedbackRequest,
  VisionIdentifyResponse,
  ChatApiResponse,
  MaterialsListResponse,
  RepairGuideResponse,
  ReceiptParseResponse,
  ReorderPredictionsResponse,
  PromotionSuggestionsResponse,
  AILogsResponse,
  AIFeedbackResponse,
} from './ai.js';

// Navigation contracts
export { NAVIGATION_ROUTES } from './navigation.js';
export type {
  GetStoreMapRequest,
  UploadStoreMapRequest,
  UpdateStoreMapRequest,
  GetRouteRequest,
  GetStoreMapResponse,
  UploadStoreMapResponse,
  UpdateStoreMapResponse,
  GetRouteResponse,
} from './navigation.js';

// Loyalty contracts
export { LOYALTY_ROUTES } from './loyalty.js';
export type {
  GetBalanceRequest,
  AwardPointsRequest,
  RedeemPointsRequest,
  AdjustPointsRequest,
  GetDealsRequest,
  GenerateDealsRequest,
  AddToWishlistRequest,
  RemoveFromWishlistRequest,
  PriceHistoryRequest,
  GetBalanceResponse,
  AwardPointsResponse,
  RedeemPointsResponse,
  AdjustPointsResponse,
  GetDealsResponse,
  GenerateDealsResponse,
  AddToWishlistResponse,
  RemoveFromWishlistResponse,
  GetWishlistResponse,
  PriceHistoryResponse,
} from './loyalty.js';

// Notification contracts
export { NOTIFICATION_ROUTES } from './notification.js';
export type {
  SendPushRequest,
  SendBulkPushRequest,
  GetPreferencesRequest,
  UpdatePreferencesRequest,
  RegisterDeviceRequest,
  UnregisterDeviceRequest,
  SendPushResponse,
  SendBulkPushResponse,
  GetPreferencesResponse,
  UpdatePreferencesResponse,
  RegisterDeviceResponse,
  UnregisterDeviceResponse,
} from './notification.js';

// Analytics contracts
export { ANALYTICS_ROUTES } from './analytics.js';
export type {
  SalesReportRequest,
  TopProductsRequest,
  SlowProductsRequest,
  CustomerMetricsRequest,
  AcquisitionReportRequest,
  AIAccuracyRequest,
  InventoryGapsRequest,
  ExportReportRequest,
  SalesReportResponse,
  TopProductsResponse,
  SlowProductsResponse,
  CustomerMetricsResponse,
  AcquisitionReportResponse,
  AIAccuracyResponse,
  InventoryGapsResponse,
  ExportReportResponse,
} from './analytics.js';
