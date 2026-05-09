/**
 * Analytics Service business logic.
 * Manages sales reports, product rankings, and metrics.
 */

export interface SalesEntry {
  orderId: string;
  productId: string;
  productName: string;
  category: string;
  quantity: number;
  revenue: number;
  date: Date;
  storeId: string;
}

export interface SalesReportResult {
  totalRevenue: number;
  totalOrders: number;
  entries: SalesEntry[];
}

export interface ProductRankingResult {
  productId: string;
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
}

export class AnalyticsService {
  private salesData: SalesEntry[] = [];

  /**
   * Get sales report filtered by date range and optional category.
   * Invariant: totalRevenue = sum of all entry revenues in the filtered set.
   */
  getSalesReport(filters: { dateFrom: Date; dateTo: Date; category?: string; storeId?: string }): SalesReportResult {
    let entries = this.salesData.filter(
      (e) => e.date >= filters.dateFrom && e.date <= filters.dateTo
    );

    if (filters.category) {
      entries = entries.filter((e) => e.category === filters.category);
    }
    if (filters.storeId) {
      entries = entries.filter((e) => e.storeId === filters.storeId);
    }

    const totalRevenue = entries.reduce((sum, e) => sum + e.revenue, 0);
    const uniqueOrders = new Set(entries.map((e) => e.orderId));

    return {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders: uniqueOrders.size,
      entries,
    };
  }

  /**
   * Get top-selling products ranked by total quantity sold.
   * Invariant: products are sorted in descending order by totalQuantity.
   */
  getTopProducts(storeId: string, dateFrom: Date, dateTo: Date): ProductRankingResult[] {
    const entries = this.salesData.filter(
      (e) => e.storeId === storeId && e.date >= dateFrom && e.date <= dateTo
    );

    const productMap = new Map<string, ProductRankingResult>();
    for (const entry of entries) {
      const existing = productMap.get(entry.productId) || {
        productId: entry.productId,
        productName: entry.productName,
        totalQuantity: 0,
        totalRevenue: 0,
      };
      existing.totalQuantity += entry.quantity;
      existing.totalRevenue += entry.revenue;
      productMap.set(entry.productId, existing);
    }

    return Array.from(productMap.values()).sort((a, b) => b.totalQuantity - a.totalQuantity);
  }

  /**
   * Get slow-moving products (lowest quantity sold).
   */
  getSlowMovingProducts(storeId: string, dateFrom: Date, dateTo: Date): ProductRankingResult[] {
    return this.getTopProducts(storeId, dateFrom, dateTo).reverse();
  }

  /** Seed sales data for testing */
  seedSalesData(entries: SalesEntry[]): void {
    this.salesData = entries;
  }
}
