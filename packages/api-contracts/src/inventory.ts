/**
 * Inventory Service API contracts
 */

import type {
  PaginatedResult,
  Reservation,
  StockAdjustment,
  StockAlert,
  StockFilters,
  StockInfo,
} from '@hardware-store/shared-types';

// Route paths
export const INVENTORY_ROUTES = {
  GET_STOCK: '/inventory/:productId/store/:storeId',
  LIST_STOCK: '/inventory/store/:storeId',
  ADJUST_STOCK: '/inventory/adjust',
  RESERVE_STOCK: '/inventory/reserve',
  RELEASE_RESERVATION: '/inventory/reservations/:id',
  LOW_STOCK_ALERTS: '/inventory/alerts/low-stock/:storeId',
  OUT_OF_STOCK_ALERTS: '/inventory/alerts/out-of-stock/:storeId',
  CONFIGURE_THRESHOLD: '/inventory/:productId/store/:storeId/threshold',
} as const;

// Request types
export interface GetStockRequest {
  params: {
    productId: string;
    storeId: string;
  };
}

export interface ListStockRequest {
  params: {
    storeId: string;
  };
  query: StockFilters;
}

export interface AdjustStockRequest {
  body: StockAdjustment;
}

export interface ReserveStockRequest {
  body: {
    productId: string;
    storeId: string;
    quantity: number;
  };
}

export interface ReleaseReservationRequest {
  params: {
    id: string;
  };
}

export interface StockAlertsRequest {
  params: {
    storeId: string;
  };
}

export interface ConfigureThresholdRequest {
  params: {
    productId: string;
    storeId: string;
  };
  body: {
    threshold: number;
  };
}

// Response types
export interface GetStockResponse {
  data: StockInfo;
}

export interface ListStockResponse {
  data: PaginatedResult<StockInfo>;
}

export interface AdjustStockResponse {
  data: StockInfo;
}

export interface ReserveStockResponse {
  data: Reservation;
}

export interface ReleaseReservationResponse {
  data: { success: boolean };
}

export interface StockAlertsResponse {
  data: StockAlert[];
}

export interface ConfigureThresholdResponse {
  data: { success: boolean };
}
