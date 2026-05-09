/**
 * Inventory Service types
 */

export interface StockInfo {
  productId: string;
  storeId: string;
  quantity: number;
  reserved: number;
  available: number;
  storageLocation: string;
  threshold: number;
  lastUpdated: Date;
}

export type StockAdjustmentReason = 'received' | 'damaged' | 'returned' | 'sold' | 'correction';

export interface StockAdjustment {
  productId: string;
  storeId: string;
  quantity: number;
  reason: StockAdjustmentReason;
  staffId: string;
  notes?: string;
}

export type StockAlertType = 'low_stock' | 'out_of_stock';

export interface StockAlert {
  productId: string;
  productName: string;
  storeId: string;
  currentLevel: number;
  threshold: number;
  type: StockAlertType;
  suggestedReorderQuantity: number;
}

export interface StockFilters {
  category?: string;
  alertType?: StockAlertType;
  belowThreshold?: boolean;
  page: number;
  pageSize: number;
}

export interface Reservation {
  id: string;
  productId: string;
  storeId: string;
  quantity: number;
  expiresAt: Date;
}
