/**
 * Product Service types
 */

export interface MultilingualText {
  en: string;
  ar: string;
  fr: string;
}

export interface Product {
  id: string;
  sku: string;
  barcode?: string;
  name: MultilingualText;
  description: MultilingualText;
  price: number;
  currency: string;
  images: string[];
  category: string;
  categoryId?: string;
  brand: string;
  specifications: Record<string, string>;
  aisleLocation: Record<string, string>;
  stockLevels: Record<string, number>;
  relatedProducts: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductSummary {
  id: string;
  sku: string;
  name: MultilingualText;
  price: number;
  currency: string;
  primaryImage?: string;
  category: string;
  brand: string;
  inStock: boolean;
}

export interface SearchQuery {
  text?: string;
  filters?: SearchFilters;
  page: number;
  pageSize: number;
  storeId?: string;
  language: 'en' | 'ar' | 'fr';
}

export interface SearchFilters {
  category?: string[];
  brand?: string[];
  priceMin?: number;
  priceMax?: number;
  inStock?: boolean;
  storeId?: string;
}

export interface Category {
  id: string;
  name: MultilingualText;
  parentId?: string;
  iconUrl?: string;
  sortOrder: number;
}

export interface ImportResult {
  totalRows: number;
  successCount: number;
  errorCount: number;
  errors: ImportError[];
}

export interface ImportError {
  row: number;
  field: string;
  message: string;
}

export interface CreateProductRequest {
  sku: string;
  barcode?: string;
  name: MultilingualText;
  description: MultilingualText;
  price: number;
  currency?: string;
  categoryId: string;
  brand: string;
  specifications?: Record<string, string>;
}

export interface UpdateProductRequest {
  name?: MultilingualText;
  description?: MultilingualText;
  price?: number;
  currency?: string;
  categoryId?: string;
  brand?: string;
  specifications?: Record<string, string>;
  isActive?: boolean;
}

export interface ProductSpecs {
  name: string;
  category: string;
  brand: string;
  specifications: Record<string, string>;
}
