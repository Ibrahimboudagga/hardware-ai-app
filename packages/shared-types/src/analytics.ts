/**
 * Analytics Service types
 */

export type ReportGroupBy = 'day' | 'week' | 'month';

export interface ReportFilters {
  storeId?: string;
  dateFrom: Date;
  dateTo: Date;
  groupBy: ReportGroupBy;
  category?: string;
  productId?: string;
}

export interface DateRange {
  from: Date;
  to: Date;
}

export interface SalesReport {
  filters: ReportFilters;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  dataPoints: SalesDataPoint[];
}

export interface SalesDataPoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface ProductRanking {
  productId: string;
  productName: string;
  totalSold: number;
  totalRevenue: number;
  rank: number;
}

export interface CustomerMetrics {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  averagePurchaseFrequency: number;
}

export interface AcquisitionReport {
  period: DateRange;
  channels: AcquisitionChannel[];
}

export interface AcquisitionChannel {
  channel: string;
  count: number;
  percentage: number;
}

export interface AIAccuracyReport {
  period: DateRange;
  overallAccuracy: number;
  categoryAccuracy: CategoryAccuracy[];
}

export interface CategoryAccuracy {
  category: string;
  totalAttempts: number;
  successfulIdentifications: number;
  accuracy: number;
}

export interface InventoryGapReport {
  storeId: string;
  gaps: InventoryGap[];
}

export interface InventoryGap {
  searchQuery: string;
  searchCount: number;
  lastSearched: Date;
  suggestedCategory?: string;
}
