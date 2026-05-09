/**
 * Common shared types used across services
 */

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  statusCode: number;
  timestamp: string;
}

export interface SuccessResponse<T = unknown> {
  data: T;
  message?: string;
}

export interface StoreBranch {
  id: string;
  name: string;
  address: string;
  city: string;
  phone?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  hours?: Record<string, { open: string; close: string }>;
  isActive: boolean;
  supportsDelivery: boolean;
}

export interface DeliveryZone {
  id: string;
  storeId: string;
  zoneName: string;
  polygon: GeoJsonPolygon;
  deliveryFee: number;
  estimatedMinutes?: number;
  isActive: boolean;
}

export interface GeoJsonPolygon {
  type: 'Polygon';
  coordinates: number[][][];
}
