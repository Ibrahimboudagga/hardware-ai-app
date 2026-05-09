/**
 * Order Service types
 */

import type { Address } from './auth.js';
import type { MultilingualText } from './product.js';

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  appliedPromotions: string[];
}

export interface CartItem {
  id: string;
  productId: string;
  name: MultilingualText;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface CartItemInput {
  productId: string;
  quantity: number;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export type PaymentMethod = 'card' | 'cash_on_delivery' | 'store_credit';

export type PaymentStatus = 'pending' | 'paid' | 'refunded';

export type FulfillmentType = 'click_collect' | 'delivery';

export interface CheckoutOptions {
  fulfillment: FulfillmentType;
  storeId: string;
  deliveryAddress?: Address;
  paymentMethod: PaymentMethod;
  loyaltyPointsRedeem?: number;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  fulfillment: FulfillmentType;
  storeId: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: MultilingualText;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface OrderFilters {
  status?: OrderStatus;
  storeId?: string;
  userId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  page: number;
  pageSize: number;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}

export interface RefundResult {
  success: boolean;
  refundId?: string;
  amount: number;
}

export interface BulkOrderResult {
  totalItems: number;
  successCount: number;
  errorCount: number;
  errors: { row: number; message: string }[];
  orderId?: string;
}

export interface Promotion {
  id: string;
  code?: string;
  title: MultilingualText;
  description: MultilingualText;
  discountType: 'percentage' | 'fixed' | 'bundle';
  discountValue: number;
  maxDiscount?: number;
  productIds?: string[];
  categoryIds?: string[];
  validFrom: Date;
  validTo: Date;
  usageLimit?: number;
  usageCount: number;
  isActive: boolean;
}

export interface CreatePromotionRequest {
  code?: string;
  title: MultilingualText;
  description: MultilingualText;
  discountType: 'percentage' | 'fixed' | 'bundle';
  discountValue: number;
  maxDiscount?: number;
  productIds?: string[];
  categoryIds?: string[];
  validFrom: Date;
  validTo: Date;
  usageLimit?: number;
}
