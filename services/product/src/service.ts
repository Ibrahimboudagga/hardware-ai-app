/**
 * Product Service business logic.
 */

import type {
  Product,
  ProductSummary,
  SearchQuery,
  CreateProductRequest,
  UpdateProductRequest,
  ImportResult,
  ImportError,
  Category,
  MultilingualText,
} from '@hardware-store/shared-types';
import type { PaginatedResult } from '@hardware-store/shared-types';
import { AppError, ErrorCode } from '@hardware-store/shared-utils';
import type { ProductRepository } from './repository.js';
import type { ProductConfig } from './config.js';

export class ProductService {
  constructor(
    private repository: ProductRepository,
    private config: ProductConfig
  ) {}

  async getById(id: string): Promise<Product> {
    const product = await this.repository.findById(id);
    if (!product) {
      throw new AppError(ErrorCode.NOT_FOUND, 'Product not found.');
    }
    return product;
  }

  async getByBarcode(barcode: string): Promise<Product> {
    const product = await this.repository.findByBarcode(barcode);
    if (!product) {
      throw new AppError(ErrorCode.NOT_FOUND, 'Product not found for this barcode.');
    }
    return product;
  }

  async search(query: SearchQuery): Promise<PaginatedResult<ProductSummary>> {
    const pageSize = Math.min(query.pageSize || this.config.search.defaultPageSize, this.config.search.maxPageSize);
    const page = Math.max(query.page || 1, 1);
    return this.repository.search({ ...query, page, pageSize });
  }

  async create(data: CreateProductRequest): Promise<Product> {
    return this.repository.create(data);
  }

  async update(id: string, data: UpdateProductRequest): Promise<Product> {
    const product = await this.repository.update(id, data);
    if (!product) {
      throw new AppError(ErrorCode.NOT_FOUND, 'Product not found.');
    }
    return product;
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.repository.delete(id);
    if (!deleted) {
      throw new AppError(ErrorCode.NOT_FOUND, 'Product not found.');
    }
  }

  async addImage(productId: string, imageUrl: string, isPrimary: boolean = false): Promise<void> {
    await this.repository.addImage(productId, imageUrl, isPrimary);
  }

  async setAisleLocation(productId: string, storeId: string, aisle: string): Promise<void> {
    await this.repository.setAisleLocation(productId, storeId, aisle);
  }

  async getCategories(): Promise<Category[]> {
    return this.repository.getCategories();
  }

  async createCategory(name: MultilingualText, parentId?: string): Promise<Category> {
    return this.repository.createCategory(name, parentId);
  }

  /**
   * Parse and validate a CSV buffer for bulk import.
   * Expected columns: sku, barcode, name_en, name_ar, name_fr, description_en, description_ar, description_fr, price, category_id, brand
   */
  parseCsvForImport(csvContent: string): { valid: CreateProductRequest[]; errors: ImportError[] } {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) {
      return { valid: [], errors: [{ row: 0, field: 'file', message: 'CSV must have a header row and at least one data row.' }] };
    }

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const requiredHeaders = ['sku', 'name_en', 'price', 'brand'];
    const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h));
    if (missingHeaders.length > 0) {
      return { valid: [], errors: [{ row: 0, field: 'headers', message: `Missing required headers: ${missingHeaders.join(', ')}` }] };
    }

    const valid: CreateProductRequest[] = [];
    const errors: ImportError[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCsvLine(lines[i]);
      const row: Record<string, string> = {};
      headers.forEach((h, idx) => {
        row[h] = values[idx]?.trim() || '';
      });

      // Validate required fields
      if (!row.sku) {
        errors.push({ row: i + 1, field: 'sku', message: 'SKU is required.' });
        continue;
      }
      if (!row.name_en) {
        errors.push({ row: i + 1, field: 'name_en', message: 'English name is required.' });
        continue;
      }
      const price = parseFloat(row.price);
      if (isNaN(price) || price < 0) {
        errors.push({ row: i + 1, field: 'price', message: 'Price must be a valid non-negative number.' });
        continue;
      }
      if (!row.brand) {
        errors.push({ row: i + 1, field: 'brand', message: 'Brand is required.' });
        continue;
      }

      valid.push({
        sku: row.sku,
        barcode: row.barcode || undefined,
        name: { en: row.name_en, ar: row.name_ar || '', fr: row.name_fr || '' },
        description: { en: row.description_en || '', ar: row.description_ar || '', fr: row.description_fr || '' },
        price,
        categoryId: row.category_id || '',
        brand: row.brand,
        specifications: row.specifications ? JSON.parse(row.specifications) : undefined,
      });
    }

    return { valid, errors };
  }

  async bulkImport(csvContent: string): Promise<ImportResult> {
    const { valid, errors } = this.parseCsvForImport(csvContent);

    let successCount = 0;
    for (const item of valid) {
      try {
        await this.repository.create(item);
        successCount++;
      } catch (err: any) {
        errors.push({ row: 0, field: 'database', message: err.message || 'Failed to insert product.' });
      }
    }

    return {
      totalRows: valid.length + errors.length,
      successCount,
      errorCount: errors.length,
      errors,
    };
  }

  exportToCsv(products: Product[]): string {
    const headers = ['sku', 'barcode', 'name_en', 'name_ar', 'name_fr', 'description_en', 'description_ar', 'description_fr', 'price', 'currency', 'brand', 'category'];
    const lines = [headers.join(',')];

    for (const p of products) {
      const row = [
        this.escapeCsvField(p.sku),
        this.escapeCsvField(p.barcode || ''),
        this.escapeCsvField(p.name.en),
        this.escapeCsvField(p.name.ar),
        this.escapeCsvField(p.name.fr),
        this.escapeCsvField(p.description.en),
        this.escapeCsvField(p.description.ar),
        this.escapeCsvField(p.description.fr),
        String(p.price),
        p.currency,
        this.escapeCsvField(p.brand),
        this.escapeCsvField(p.category),
      ];
      lines.push(row.join(','));
    }

    return lines.join('\n');
  }

  private parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  }

  private escapeCsvField(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }
}
