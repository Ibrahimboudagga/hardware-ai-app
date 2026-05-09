/**
 * Analytics Service API contracts
 */

import type {
  AIAccuracyReport,
  AcquisitionReport,
  CustomerMetrics,
  InventoryGapReport,
  ProductRanking,
  ReportFilters,
  SalesReport,
} from '@hardware-store/shared-types';

// Route paths
export const ANALYTICS_ROUTES = {
  SALES_REPORT: '/analytics/sales',
  TOP_PRODUCTS: '/analytics/products/top',
  SLOW_PRODUCTS: '/analytics/products/slow',
  CUSTOMER_METRICS: '/analytics/customers',
  ACQUISITION_REPORT: '/analytics/acquisition',
  AI_ACCURACY: '/analytics/ai/accuracy',
  INVENTORY_GAPS: '/analytics/inventory/gaps/:storeId',
  EXPORT_REPORT: '/analytics/export',
} as const;

// Request types
export interface SalesReportRequest {
  query: ReportFilters;
}

export interface TopProductsRequest {
  query: {
    storeId: string;
    from: string;
    to: string;
    limit?: number;
  };
}

export interface SlowProductsRequest {
  query: {
    storeId: string;
    from: string;
    to: string;
    limit?: number;
  };
}

export interface CustomerMetricsRequest {
  query: {
    storeId: string;
    from: string;
    to: string;
  };
}

export interface AcquisitionReportRequest {
  query: {
    from: string;
    to: string;
  };
}

export interface AIAccuracyRequest {
  query: {
    from: string;
    to: string;
  };
}

export interface InventoryGapsRequest {
  params: {
    storeId: string;
  };
}

export interface ExportReportRequest {
  query: {
    reportType: string;
    format: 'pdf' | 'xlsx';
  };
  body: ReportFilters;
}

// Response types
export interface SalesReportResponse {
  data: SalesReport;
}

export interface TopProductsResponse {
  data: ProductRanking[];
}

export interface SlowProductsResponse {
  data: ProductRanking[];
}

export interface CustomerMetricsResponse {
  data: CustomerMetrics;
}

export interface AcquisitionReportResponse {
  data: AcquisitionReport;
}

export interface AIAccuracyResponse {
  data: AIAccuracyReport;
}

export interface InventoryGapsResponse {
  data: InventoryGapReport;
}

export interface ExportReportResponse {
  data: ArrayBuffer;
}
