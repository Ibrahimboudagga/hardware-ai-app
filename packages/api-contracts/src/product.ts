/**
 * Product Service API contracts
 */

import type {
  CreateProductRequest,
  ImportResult,
  MultilingualText,
  PaginatedResult,
  Product,
  ProductSummary,
  SearchFilters,
  SearchQuery,
  UpdateProductRequest,
} from '@hardware-store/shared-types';

// Route paths
export const PRODUCT_ROUTES = {
  SEARCH: '/products/search',
  GET_BY_ID: '/products/:id',
  GET_BY_BARCODE: '/products/barcode/:code',
  CREATE: '/products',
  UPDATE: '/products/:id',
  DELETE: '/products/:id',
  IMPORT: '/products/import',
  EXPORT: '/products/export',
  GENERATE_DESCRIPTION: '/products/:id/description/generate',
} as const;

// Request types
export interface ProductSearchRequest {
  query: SearchQuery;
}

export interface GetProductByIdRequest {
  params: {
    id: string;
  };
}

export interface GetProductByBarcodeRequest {
  params: {
    code: string;
  };
}

export interface CreateProductApiRequest {
  body: CreateProductRequest;
}

export interface UpdateProductApiRequest {
  params: {
    id: string;
  };
  body: UpdateProductRequest;
}

export interface DeleteProductRequest {
  params: {
    id: string;
  };
}

export interface ImportProductsRequest {
  body: {
    file: Buffer;
    format: 'csv' | 'xlsx';
  };
}

export interface ExportProductsRequest {
  query: {
    filters?: SearchFilters;
    format: 'csv' | 'xlsx';
  };
}

export interface GenerateDescriptionRequest {
  params: {
    id: string;
  };
  body: {
    specifications: Record<string, string>;
  };
}

// Response types
export interface ProductSearchResponse {
  data: PaginatedResult<ProductSummary>;
}

export interface GetProductResponse {
  data: Product;
}

export interface CreateProductResponse {
  data: Product;
}

export interface UpdateProductResponse {
  data: Product;
}

export interface DeleteProductResponse {
  data: { success: boolean };
}

export interface ImportProductsResponse {
  data: ImportResult;
}

export interface ExportProductsResponse {
  data: ArrayBuffer;
}

export interface GenerateDescriptionResponse {
  data: MultilingualText;
}
