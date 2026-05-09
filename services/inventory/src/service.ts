/**
 * Inventory Service business logic.
 * Manages stock levels, adjustments, reservations, and alerts.
 */

import type {
  StockInfo,
  StockAdjustment,
  StockAlert,
  StockAlertType,
  Reservation,
} from '@hardware-store/shared-types';
import { AppError, ErrorCode } from '@hardware-store/shared-utils';

export interface StockStore {
  getStock(productId: string, storeId: string): StockInfo | undefined;
  setStock(info: StockInfo): void;
}

/**
 * Core inventory logic - pure functions for testability.
 */
export class InventoryService {
  private stockStore: Map<string, StockInfo> = new Map();
  private reservations: Map<string, Reservation> = new Map();
  private adjustmentLog: Array<StockAdjustment & { timestamp: Date }> = [];
  private thresholds: Map<string, number> = new Map();

  private key(productId: string, storeId: string): string {
    return `${productId}:${storeId}`;
  }

  getStockLevel(productId: string, storeId: string): StockInfo {
    const stock = this.stockStore.get(this.key(productId, storeId));
    if (!stock) {
      return {
        productId,
        storeId,
        quantity: 0,
        reserved: 0,
        available: 0,
        storageLocation: '',
        threshold: this.thresholds.get(this.key(productId, storeId)) || 5,
        lastUpdated: new Date(),
      };
    }
    return { ...stock, available: stock.quantity - stock.reserved };
  }

  /**
   * Apply a stock adjustment. Returns the updated stock info.
   * Invariant: After adjustment, quantity = previous_quantity + adjustment.quantity
   */
  adjustStock(adjustment: StockAdjustment): StockInfo {
    const k = this.key(adjustment.productId, adjustment.storeId);
    const current = this.stockStore.get(k) || {
      productId: adjustment.productId,
      storeId: adjustment.storeId,
      quantity: 0,
      reserved: 0,
      available: 0,
      storageLocation: '',
      threshold: this.thresholds.get(k) || 5,
      lastUpdated: new Date(),
    };

    const newQuantity = current.quantity + adjustment.quantity;
    if (newQuantity < 0) {
      throw new AppError(ErrorCode.INSUFFICIENT_STOCK, 'Stock cannot go below zero.');
    }

    const updated: StockInfo = {
      ...current,
      quantity: newQuantity,
      available: newQuantity - current.reserved,
      lastUpdated: new Date(),
    };

    this.stockStore.set(k, updated);
    this.adjustmentLog.push({ ...adjustment, timestamp: new Date() });

    return updated;
  }

  /**
   * Reserve stock for a Click & Collect order.
   * Invariant: reserved <= quantity at all times.
   */
  reserveStock(productId: string, storeId: string, quantity: number): Reservation {
    const k = this.key(productId, storeId);
    const stock = this.stockStore.get(k);

    if (!stock || stock.quantity - stock.reserved < quantity) {
      throw new AppError(ErrorCode.INSUFFICIENT_STOCK, 'Not enough available stock to reserve.');
    }

    const reservation: Reservation = {
      id: `res-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      productId,
      storeId,
      quantity,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
    };

    stock.reserved += quantity;
    stock.available = stock.quantity - stock.reserved;
    stock.lastUpdated = new Date();
    this.stockStore.set(k, stock);
    this.reservations.set(reservation.id, reservation);

    return reservation;
  }

  /**
   * Release a reservation (auto-release after 30 minutes or manual release).
   */
  releaseReservation(reservationId: string): void {
    const reservation = this.reservations.get(reservationId);
    if (!reservation) return;

    const k = this.key(reservation.productId, reservation.storeId);
    const stock = this.stockStore.get(k);
    if (stock) {
      stock.reserved = Math.max(0, stock.reserved - reservation.quantity);
      stock.available = stock.quantity - stock.reserved;
      stock.lastUpdated = new Date();
      this.stockStore.set(k, stock);
    }

    this.reservations.delete(reservationId);
  }

  /**
   * Configure the low-stock threshold for a product at a store.
   */
  configureThreshold(productId: string, storeId: string, threshold: number): void {
    const k = this.key(productId, storeId);
    this.thresholds.set(k, threshold);
    const stock = this.stockStore.get(k);
    if (stock) {
      stock.threshold = threshold;
      this.stockStore.set(k, stock);
    }
  }

  /**
   * Check if a stock level triggers an alert.
   * Returns the alert type or null if no alert.
   */
  checkAlert(productId: string, storeId: string): StockAlertType | null {
    const stock = this.getStockLevel(productId, storeId);
    if (stock.quantity === 0) return 'out_of_stock';
    if (stock.quantity <= stock.threshold) return 'low_stock';
    return null;
  }

  /**
   * Get all low-stock alerts for a store.
   */
  getLowStockAlerts(storeId: string): StockAlert[] {
    const alerts: StockAlert[] = [];
    for (const [, stock] of this.stockStore) {
      if (stock.storeId !== storeId) continue;
      if (stock.quantity <= stock.threshold) {
        alerts.push({
          productId: stock.productId,
          productName: '', // Would be populated from product service
          storeId: stock.storeId,
          currentLevel: stock.quantity,
          threshold: stock.threshold,
          type: stock.quantity === 0 ? 'out_of_stock' : 'low_stock',
          suggestedReorderQuantity: stock.threshold * 3,
        });
      }
    }
    return alerts;
  }

  /** Seed stock for testing */
  seedStock(info: StockInfo): void {
    const k = this.key(info.productId, info.storeId);
    this.stockStore.set(k, { ...info, available: info.quantity - info.reserved });
  }
}
