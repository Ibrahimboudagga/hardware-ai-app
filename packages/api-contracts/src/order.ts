/**
 * Order Service API contracts
 */

import type {
  BulkOrderResult,
  Cart,
  CartItemInput,
  CheckoutOptions,
  CreatePromotionRequest,
  Order,
  OrderFilters,
  OrderStatus,
  PaginatedResult,
  PaymentMethod,
  PaymentResult,
  Promotion,
  RefundResult,
} from '@hardware-store/shared-types';

// Route paths
export const ORDER_ROUTES = {
  GET_CART: '/cart',
  ADD_TO_CART: '/cart/items',
  UPDATE_CART_ITEM: '/cart/items/:id',
  REMOVE_CART_ITEM: '/cart/items/:id',
  CHECKOUT: '/orders/checkout',
  PAY: '/orders/:id/pay',
  GET_ORDER: '/orders/:id',
  LIST_ORDERS: '/orders',
  UPDATE_STATUS: '/orders/:id/status',
  CANCEL: '/orders/:id/cancel',
  REFUND: '/orders/:id/refund',
  BULK_ORDER: '/orders/bulk',
  INVOICE: '/orders/:id/invoice',
  CREATE_PROMOTION: '/promotions',
  ACTIVE_PROMOTIONS: '/promotions/active',
  APPLY_PROMOTION: '/cart/promotions',
} as const;

// Request types
export interface AddToCartRequest {
  body: CartItemInput;
}

export interface UpdateCartItemRequest {
  params: {
    id: string;
  };
  body: {
    quantity: number;
  };
}

export interface RemoveCartItemRequest {
  params: {
    id: string;
  };
}

export interface CheckoutRequest {
  body: CheckoutOptions;
}

export interface PayOrderRequest {
  params: {
    id: string;
  };
  body: {
    paymentMethod: PaymentMethod;
  };
}

export interface GetOrderRequest {
  params: {
    id: string;
  };
}

export interface ListOrdersRequest {
  query: OrderFilters;
}

export interface UpdateOrderStatusRequest {
  params: {
    id: string;
  };
  body: {
    status: OrderStatus;
  };
}

export interface CancelOrderRequest {
  params: {
    id: string;
  };
  body: {
    reason: string;
  };
}

export interface RefundOrderRequest {
  params: {
    id: string;
  };
  body: {
    items?: string[];
  };
}

export interface BulkOrderRequest {
  body: {
    tradeAccountId: string;
    csvData: Buffer;
  };
}

export interface InvoiceRequest {
  params: {
    id: string;
  };
}

export interface CreatePromotionApiRequest {
  body: CreatePromotionRequest;
}

export interface ApplyPromotionRequest {
  body: {
    code: string;
  };
}

export interface ActivePromotionsRequest {
  query: {
    storeId: string;
  };
}

// Response types
export interface GetCartResponse {
  data: Cart;
}

export interface AddToCartResponse {
  data: Cart;
}

export interface UpdateCartItemResponse {
  data: Cart;
}

export interface RemoveCartItemResponse {
  data: Cart;
}

export interface CheckoutResponse {
  data: Order;
}

export interface PayOrderResponse {
  data: PaymentResult;
}

export interface GetOrderResponse {
  data: Order;
}

export interface ListOrdersResponse {
  data: PaginatedResult<Order>;
}

export interface UpdateOrderStatusResponse {
  data: Order;
}

export interface CancelOrderResponse {
  data: Order;
}

export interface RefundOrderResponse {
  data: RefundResult;
}

export interface BulkOrderResponse {
  data: BulkOrderResult;
}

export interface CreatePromotionResponse {
  data: Promotion;
}

export interface ApplyPromotionResponse {
  data: Cart;
}

export interface ActivePromotionsResponse {
  data: Promotion[];
}
