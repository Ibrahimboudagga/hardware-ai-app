/**
 * Product Service database repository.
 */

import type { Pool, QueryResult } from 'pg';
import type {
  Product,
  ProductSummary,
  SearchQuery,
  SearchFilters,
  Category,
  MultilingualText,
  CreateProductRequest,
  UpdateProductRequest,
  ImportResult,
  ImportError,
} from '@hardware-store/shared-types';
import type { PaginatedResult } from '@hardware-store/shared-types';

export class ProductRepository {
  constructor(private pool: Pool) {}

  async findById(id: string): Promise<Product | null> {
    const result = await this.pool.query(
      `SELECT p.*, c.name_en as category_name,
              COALESCE(json_agg(DISTINCT pi.image_url) FILTER (WHERE pi.image_url IS NOT NULL), '[]') as images,
              COALESCE(json_object_agg(DISTINCT pal.store_id, pal.aisle) FILTER (WHERE pal.store_id IS NOT NULL), '{}') as aisle_locations,
              COALESCE(json_object_agg(DISTINCT sl.store_id, sl.quantity) FILTER (WHERE sl.store_id IS NOT NULL), '{}') as stock_levels
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN product_images pi ON pi.product_id = p.id
       LEFT JOIN product_aisle_locations pal ON pal.product_id = p.id
       LEFT JOIN stock_levels sl ON sl.product_id = p.id
       WHERE p.id = $1
       GROUP BY p.id, c.name_en`,
      [id]
    );
    if (!result.rows[0]) return null;
    return this.mapRowToProduct(result.rows[0]);
  }

  async findByBarcode(barcode: string): Promise<Product | null> {
    const result = await this.pool.query(
      `SELECT p.*, c.name_en as category_name,
              COALESCE(json_agg(DISTINCT pi.image_url) FILTER (WHERE pi.image_url IS NOT NULL), '[]') as images,
              COALESCE(json_object_agg(DISTINCT pal.store_id, pal.aisle) FILTER (WHERE pal.store_id IS NOT NULL), '{}') as aisle_locations,
              COALESCE(json_object_agg(DISTINCT sl.store_id, sl.quantity) FILTER (WHERE sl.store_id IS NOT NULL), '{}') as stock_levels
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN product_images pi ON pi.product_id = p.id
       LEFT JOIN product_aisle_locations pal ON pal.product_id = p.id
       LEFT JOIN stock_levels sl ON sl.product_id = p.id
       WHERE p.barcode = $1 AND p.is_active = true
       GROUP BY p.id, c.name_en`,
      [barcode]
    );
    if (!result.rows[0]) return null;
    return this.mapRowToProduct(result.rows[0]);
  }

  async search(query: SearchQuery): Promise<PaginatedResult<ProductSummary>> {
    const conditions: string[] = ['p.is_active = true'];
    const params: unknown[] = [];
    let paramIndex = 1;

    // Full-text search
    if (query.text) {
      conditions.push(
        `(to_tsvector('english', p.name_en || ' ' || COALESCE(p.description_en, '') || ' ' || COALESCE(p.brand, ''))
          @@ plainto_tsquery('english', $${paramIndex}))`
      );
      params.push(query.text);
      paramIndex++;
    }

    // Filters
    if (query.filters) {
      const f = query.filters;
      if (f.category && f.category.length > 0) {
        conditions.push(`p.category_id = ANY($${paramIndex})`);
        params.push(f.category);
        paramIndex++;
      }
      if (f.brand && f.brand.length > 0) {
        conditions.push(`p.brand = ANY($${paramIndex})`);
        params.push(f.brand);
        paramIndex++;
      }
      if (f.priceMin !== undefined) {
        conditions.push(`p.price >= $${paramIndex}`);
        params.push(f.priceMin);
        paramIndex++;
      }
      if (f.priceMax !== undefined) {
        conditions.push(`p.price <= $${paramIndex}`);
        params.push(f.priceMax);
        paramIndex++;
      }
      if (f.inStock && f.storeId) {
        conditions.push(
          `EXISTS (SELECT 1 FROM stock_levels sl WHERE sl.product_id = p.id AND sl.store_id = $${paramIndex} AND sl.quantity > 0)`
        );
        params.push(f.storeId);
        paramIndex++;
      }
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (query.page - 1) * query.pageSize;

    // Count total
    const countResult = await this.pool.query(
      `SELECT COUNT(*) as total FROM products p ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].total, 10);

    // Fetch page
    const dataResult = await this.pool.query(
      `SELECT p.id, p.sku, p.name_en, p.name_ar, p.name_fr, p.price, p.currency, p.brand,
              c.name_en as category_name,
              (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = true LIMIT 1) as primary_image,
              EXISTS (SELECT 1 FROM stock_levels sl WHERE sl.product_id = p.id AND sl.quantity > 0) as in_stock
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       ${whereClause}
       ORDER BY p.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, query.pageSize, offset]
    );

    const data: ProductSummary[] = dataResult.rows.map((row) => ({
      id: row.id,
      sku: row.sku,
      name: { en: row.name_en, ar: row.name_ar || '', fr: row.name_fr || '' },
      price: parseFloat(row.price),
      currency: row.currency || 'USD',
      primaryImage: row.primary_image || undefined,
      category: row.category_name || '',
      brand: row.brand || '',
      inStock: row.in_stock,
    }));

    return {
      data,
      total,
      page: query.page,
      pageSize: query.pageSize,
      totalPages: Math.ceil(total / query.pageSize),
    };
  }

  async create(data: CreateProductRequest): Promise<Product> {
    const result = await this.pool.query(
      `INSERT INTO products (sku, barcode, name_en, name_ar, name_fr, description_en, description_ar, description_fr, price, currency, category_id, brand, specifications)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [
        data.sku,
        data.barcode || null,
        data.name.en,
        data.name.ar,
        data.name.fr,
        data.description.en,
        data.description.ar,
        data.description.fr,
        data.price,
        data.currency || 'USD',
        data.categoryId,
        data.brand,
        JSON.stringify(data.specifications || {}),
      ]
    );
    return this.mapRowToProduct(result.rows[0]);
  }

  async update(id: string, data: UpdateProductRequest): Promise<Product | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (data.name) {
      fields.push(`name_en = $${paramIndex++}`, `name_ar = $${paramIndex++}`, `name_fr = $${paramIndex++}`);
      values.push(data.name.en, data.name.ar, data.name.fr);
    }
    if (data.description) {
      fields.push(`description_en = $${paramIndex++}`, `description_ar = $${paramIndex++}`, `description_fr = $${paramIndex++}`);
      values.push(data.description.en, data.description.ar, data.description.fr);
    }
    if (data.price !== undefined) {
      fields.push(`price = $${paramIndex++}`);
      values.push(data.price);
    }
    if (data.currency) {
      fields.push(`currency = $${paramIndex++}`);
      values.push(data.currency);
    }
    if (data.categoryId) {
      fields.push(`category_id = $${paramIndex++}`);
      values.push(data.categoryId);
    }
    if (data.brand) {
      fields.push(`brand = $${paramIndex++}`);
      values.push(data.brand);
    }
    if (data.specifications) {
      fields.push(`specifications = $${paramIndex++}`);
      values.push(JSON.stringify(data.specifications));
    }
    if (data.isActive !== undefined) {
      fields.push(`is_active = $${paramIndex++}`);
      values.push(data.isActive);
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await this.pool.query(
      `UPDATE products SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    if (!result.rows[0]) return null;
    return this.mapRowToProduct(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.pool.query(
      'UPDATE products SET is_active = false, updated_at = NOW() WHERE id = $1',
      [id]
    );
    return (result.rowCount ?? 0) > 0;
  }

  async addImage(productId: string, imageUrl: string, isPrimary: boolean): Promise<void> {
    if (isPrimary) {
      await this.pool.query(
        'UPDATE product_images SET is_primary = false WHERE product_id = $1',
        [productId]
      );
    }
    await this.pool.query(
      'INSERT INTO product_images (product_id, image_url, is_primary) VALUES ($1, $2, $3)',
      [productId, imageUrl, isPrimary]
    );
  }

  async setAisleLocation(productId: string, storeId: string, aisle: string): Promise<void> {
    await this.pool.query(
      `INSERT INTO product_aisle_locations (product_id, store_id, aisle)
       VALUES ($1, $2, $3)
       ON CONFLICT (product_id, store_id) DO UPDATE SET aisle = $3`,
      [productId, storeId, aisle]
    );
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    const result = await this.pool.query(
      'SELECT * FROM categories ORDER BY sort_order, name_en'
    );
    return result.rows.map((row) => ({
      id: row.id,
      name: { en: row.name_en, ar: row.name_ar || '', fr: row.name_fr || '' },
      parentId: row.parent_id || undefined,
      iconUrl: row.icon_url || undefined,
      sortOrder: row.sort_order,
    }));
  }

  async createCategory(name: MultilingualText, parentId?: string): Promise<Category> {
    const result = await this.pool.query(
      'INSERT INTO categories (name_en, name_ar, name_fr, parent_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [name.en, name.ar, name.fr, parentId || null]
    );
    const row = result.rows[0];
    return {
      id: row.id,
      name: { en: row.name_en, ar: row.name_ar || '', fr: row.name_fr || '' },
      parentId: row.parent_id || undefined,
      iconUrl: row.icon_url || undefined,
      sortOrder: row.sort_order,
    };
  }

  private mapRowToProduct(row: any): Product {
    return {
      id: row.id,
      sku: row.sku,
      barcode: row.barcode || undefined,
      name: { en: row.name_en || '', ar: row.name_ar || '', fr: row.name_fr || '' },
      description: { en: row.description_en || '', ar: row.description_ar || '', fr: row.description_fr || '' },
      price: parseFloat(row.price),
      currency: row.currency || 'USD',
      images: Array.isArray(row.images) ? row.images.filter(Boolean) : [],
      category: row.category_name || '',
      categoryId: row.category_id || undefined,
      brand: row.brand || '',
      specifications: row.specifications || {},
      aisleLocation: row.aisle_locations || {},
      stockLevels: row.stock_levels || {},
      relatedProducts: [],
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
