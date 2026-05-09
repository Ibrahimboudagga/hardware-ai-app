/**
 * Order Service business logic.
 * Manages cart, checkout, orders, promotions, and bulk orders.
 */

import type {
  Cart,
  CartItem,
  CartItemInput,
  Order,
  OrderStatus,
  OrderItem,
  OrderFilters,
  CheckoutOptions,
  Promotion,
  CreatePromotionRequest,
  BulkOrderResult,
  FulfillmentType,
  PaymentMethod,
} from '@hardware-store/shared-types';
import { AppError, ErrorCode } from '@hardware-store/shared-utils';

/** Valid order status transitions */
const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['out_for_delivery', 'completed', 'cancelled'],
  out_for_delivery: ['completed'],
  completed: ['refunded'],
  cancelled: [],
  refunded: [],
};

export class OrderService {
  private carts: Map<string, Cart> = new Map();
  private orders: Map<string, Order> = new Map();
  private promotions: Map<string, Promotion> = new Map();
  private orderCounter = 0;

  // --- Cart operations ---

  getCart(userId: string): Cart {
    return this.carts.get(userId) || this.createEmptyCart(userId);
  }

  addToCart(userId: string, item: CartItemInput, productInfo: { name: any; price: number; imageUrl: string }): Cart {
    const cart = this.getCart(userId);
    const existing = cart.items.find((i) => i.productId === item.productId);

    if (existing) {
      existing.quantity += item.quantity;
    } else {
      cart.items.push({
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        productId: item.productId,
        name: productInfo.name,
        price: productInfo.price,
        quantity: item.quantity,
        imageUrl: productInfo.imageUrl,
      });
    }

    this.recalculateCart(cart);
    this.carts.set(userId, cart);
    return cart;
  }

  updateCartItem(userId: string, itemId: string, quantity: number): Cart {
    const cart = this.getCart(userId);
    const item = cart.items.find((i) => i.id === itemId);
    if (!item) {
      throw new AppError(ErrorCode.NOT_FOUND, 'Cart item not found.');
    }

    if (quantity <= 0) {
      cart.items = cart.items.filter((i) => i.id !== itemId);
    } else {
      item.quantity = quantity;
    }

    this.recalculateCart(cart);
    this.carts.set(userId, cart);
    return cart;
  }

  removeFromCart(userId: string, itemId: string): Cart {
    const cart = this.getCart(userId);
    cart.items = cart.items.filter((i) => i.id !== itemId);
    this.recalculateCart(cart);
    this.carts.set(userId, cart);
    return cart;
  }

  clearCart(userId: string): void {
    this.carts.delete(userId);
  }

  // --- Checkout ---

  checkout(userId: string, options: CheckoutOptions): Order {
    const cart = this.getCart(userId);
    if (cart.items.length === 0) {
      throw new AppError(ErrorCode.VALIDATION_ERROR, 'Cart is empty.');
    }

    const deliveryFee = options.fulfillment === 'delivery' ? this.calculateDeliveryFee(options.storeId, options.deliveryAddress) : 0;

    const order: Order = {
      id: `order-${++this.orderCounter}`,
      userId,
      items: cart.items.map((item) => ({ ...item })),
      status: 'pending',
      fulfillment: options.fulfillment,
      storeId: options.storeId,
      subtotal: cart.subtotal,
      discount: cart.discount,
      deliveryFee,
      total: cart.subtotal - cart.discount + deliveryFee,
      paymentMethod: options.paymentMethod,
      paymentStatus: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.orders.set(order.id, order);
    this.clearCart(userId);
    return order;
  }

  // --- Order management ---

  getOrder(orderId: string): Order {
    const order = this.orders.get(orderId);
    if (!order) throw new AppError(ErrorCode.NOT_FOUND, 'Order not found.');
    return order;
  }

  /**
   * Transition order status. Validates the transition is allowed.
   */
  updateOrderStatus(orderId: string, newStatus: OrderStatus): Order {
    const order = this.orders.get(orderId);
    if (!order) throw new AppError(ErrorCode.NOT_FOUND, 'Order not found.');

    if (!this.isValidTransition(order.status, newStatus)) {
      throw new AppError(
        ErrorCode.INVALID_ORDER_STATUS,
        `Cannot transition from '${order.status}' to '${newStatus}'.`
      );
    }

    order.status = newStatus;
    order.updatedAt = new Date();
    this.orders.set(orderId, order);
    return order;
  }

  /**
   * Check if a status transition is valid.
   */
  isValidTransition(from: OrderStatus, to: OrderStatus): boolean {
    return VALID_TRANSITIONS[from]?.includes(to) ?? false;
  }

  cancelOrder(orderId: string): Order {
    return this.updateOrderStatus(orderId, 'cancelled');
  }

  processRefund(orderId: string): { order: Order; refundAmount: number } {
    const order = this.updateOrderStatus(orderId, 'refunded');
    order.paymentStatus = 'refunded';
    this.orders.set(orderId, order);
    return { order, refundAmount: order.total };
  }

  // --- Promotions ---

  createPromotion(data: CreatePromotionRequest): Promotion {
    const promotion: Promotion = {
      id: `promo-${Date.now()}`,
      ...data,
      usageCount: 0,
      isActive: true,
    };
    this.promotions.set(promotion.id, promotion);
    return promotion;
  }

  /**
   * Apply a promotion to a cart. Calculates the discount based on type.
   */
  applyPromotion(userId: string, promotionId: string): Cart {
    const cart = this.getCart(userId);
    const promo = this.promotions.get(promotionId);
    if (!promo) throw new AppError(ErrorCode.NOT_FOUND, 'Promotion not found.');
    if (!promo.isActive) throw new AppError(ErrorCode.PROMOTION_EXPIRED, 'Promotion is not active.');

    const now = new Date();
    if (now < promo.validFrom || now > promo.validTo) {
      throw new AppError(ErrorCode.PROMOTION_EXPIRED, 'Promotion has expired.');
    }
    if (promo.usageLimit && promo.usageCount >= promo.usageLimit) {
      throw new AppError(ErrorCode.PROMOTION_LIMIT_REACHED, 'Promotion usage limit reached.');
    }

    let discount = 0;
    switch (promo.discountType) {
      case 'percentage':
        discount = cart.subtotal * (promo.discountValue / 100);
        if (promo.maxDiscount) discount = Math.min(discount, promo.maxDiscount);
        break;
      case 'fixed':
        discount = Math.min(promo.discountValue, cart.subtotal);
        break;
      case 'bundle':
        discount = promo.discountValue;
        break;
    }

    cart.discount = Math.round(discount * 100) / 100;
    cart.total = cart.subtotal - cart.discount;
    cart.appliedPromotions.push(promotionId);
    this.carts.set(userId, cart);
    return cart;
  }

  // --- Bulk orders ---

  parseBulkOrderCsv(csvContent: string): { items: { sku: string; quantity: number }[]; errors: { row: number; message: string }[] } {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) {
      return { items: [], errors: [{ row: 0, message: 'CSV must have a header and at least one data row.' }] };
    }

    const items: { sku: string; quantity: number }[] = [];
    const errors: { row: number; message: string }[] = [];

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((s) => s.trim());
      const sku = parts[0];
      const quantity = parseInt(parts[1], 10);

      if (!sku) {
        errors.push({ row: i + 1, message: 'SKU is required.' });
        continue;
      }
      if (isNaN(quantity) || quantity <= 0) {
        errors.push({ row: i + 1, message: 'Quantity must be a positive integer.' });
        continue;
      }

      items.push({ sku, quantity });
    }

    return { items, errors };
  }

  // --- Delivery fee calculation ---

  calculateDeliveryFee(_storeId: string, _address?: any): number {
    // In production, this would look up delivery zones
    return 5.00;
  }

  // --- Helpers ---

  private createEmptyCart(userId: string): Cart {
    return {
      id: `cart-${userId}`,
      userId,
      items: [],
      subtotal: 0,
      discount: 0,
      total: 0,
      appliedPromotions: [],
    };
  }

  /**
   * Recalculate cart totals.
   * Invariant: total = sum(item.price * item.quantity) - discount
   */
  recalculateCart(cart: Cart): void {
    cart.subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cart.subtotal = Math.round(cart.subtotal * 100) / 100;
    cart.total = Math.round((cart.subtotal - cart.discount) * 100) / 100;
  }

  /** Seed an order for testing */
  seedOrder(order: Order): void {
    this.orders.set(order.id, order);
  }

  /** Seed a promotion for testing */
  seedPromotion(promo: Promotion): void {
    this.promotions.set(promo.id, promo);
  }
}

export { VALID_TRANSITIONS };
