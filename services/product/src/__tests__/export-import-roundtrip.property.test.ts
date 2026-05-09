/**
 * Property Test: Product Export/Import Round-Trip
 * Validates: Requirements 15.3
 *
 * Property 18: When an administrator exports products and re-imports them,
 * the data should be preserved (round-trip consistency).
 */

import * as fc from 'fast-check';
import { ProductService } from '../service';
import type { ProductRepository } from '../repository';
import type { ProductConfig } from '../config';
import type { Product } from '@hardware-store/shared-types';

const mockConfig: ProductConfig = {
  port: 3002,
  database: { host: 'localhost', port: 5432, database: 'test', user: 'test', password: 'test' },
  s3: { endpoint: 'http://localhost:4566', bucket: 'test', region: 'us-east-1' },
  search: { maxPageSize: 100, defaultPageSize: 20 },
};

// Generate products with safe characters (no commas/quotes/newlines in text fields for simple CSV)
const safeStringArb = fc.string({ minLength: 1, maxLength: 30 }).filter(
  (s) => !s.includes(',') && !s.includes('"') && !s.includes('\n') && !s.includes('\r') && s.trim() === s && s.trim().length > 0
);

const productArb: fc.Arbitrary<Product> = fc.record({
  id: fc.uuid(),
  sku: fc.stringMatching(/^[A-Z]{2,4}-\d{3,5}$/),
  barcode: fc.option(fc.stringMatching(/^\d{8,13}$/), { nil: undefined }),
  name: fc.record({ en: safeStringArb, ar: safeStringArb, fr: safeStringArb }),
  description: fc.record({ en: safeStringArb, ar: safeStringArb, fr: safeStringArb }),
  price: fc.float({ min: Math.fround(0.01), max: Math.fround(9999.99), noNaN: true }).map((p) => Math.round(p * 100) / 100),
  currency: fc.constant('USD'),
  images: fc.constant([]),
  category: fc.constantFrom('tools', 'paint', 'plumbing'),
  categoryId: fc.option(fc.uuid(), { nil: undefined }),
  brand: fc.constantFrom('DeWalt', 'Bosch', 'Makita'),
  specifications: fc.constant({}),
  aisleLocation: fc.constant({}),
  stockLevels: fc.constant({}),
  relatedProducts: fc.constant([]),
  isActive: fc.constant(true),
  createdAt: fc.constant(new Date()),
  updatedAt: fc.constant(new Date()),
});

describe('Property 18: Product Export/Import Round-Trip', () => {
  const service = new ProductService(null as unknown as ProductRepository, mockConfig);

  it('exported CSV should be re-importable and preserve key fields', () => {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 1, maxLength: 10 }),
        (products) => {
          // Export to CSV
          const csv = service.exportToCsv(products);

          // Re-import the CSV
          const { valid, errors } = service.parseCsvForImport(csv);

          // All products should be successfully parsed
          expect(errors.length).toBe(0);
          expect(valid.length).toBe(products.length);

          // Verify key fields are preserved
          for (let i = 0; i < products.length; i++) {
            expect(valid[i].sku).toBe(products[i].sku);
            expect(valid[i].name.en).toBe(products[i].name.en);
            expect(valid[i].name.ar).toBe(products[i].name.ar);
            expect(valid[i].name.fr).toBe(products[i].name.fr);
            expect(valid[i].price).toBeCloseTo(products[i].price, 1);
            expect(valid[i].brand).toBe(products[i].brand);
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  it('export should produce valid CSV with correct number of rows', () => {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 0, maxLength: 20 }),
        (products) => {
          const csv = service.exportToCsv(products);
          const lines = csv.trim().split('\n');

          // Header + data rows
          expect(lines.length).toBe(products.length + 1);
          // First line should be the header
          expect(lines[0]).toContain('sku');
          expect(lines[0]).toContain('name_en');
          expect(lines[0]).toContain('price');
        }
      ),
      { numRuns: 30 }
    );
  });
});
