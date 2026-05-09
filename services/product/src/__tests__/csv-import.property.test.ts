/**
 * Property Test: CSV Bulk Import Validation
 * Validates: Requirements 15.2
 *
 * Property 17: When an administrator uploads a CSV file, the Admin_Dashboard SHALL
 * bulk-import product records and report any validation errors per row.
 *
 * For any CSV with valid rows, all valid rows should be parsed successfully.
 * For any CSV with invalid rows, errors should report the exact row number and field.
 */

import * as fc from 'fast-check';
import { ProductService } from '../service';
import type { ProductRepository } from '../repository';
import type { ProductConfig } from '../config';

const mockConfig: ProductConfig = {
  port: 3002,
  database: { host: 'localhost', port: 5432, database: 'test', user: 'test', password: 'test' },
  s3: { endpoint: 'http://localhost:4566', bucket: 'test', region: 'us-east-1' },
  search: { maxPageSize: 100, defaultPageSize: 20 },
};

describe('Property 17: CSV Bulk Import Validation', () => {
  const service = new ProductService(null as unknown as ProductRepository, mockConfig);

  it('valid CSV rows should be parsed without errors', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            sku: fc.stringMatching(/^[A-Z]{2,5}-\d{3,5}$/),
            name: fc.string({ minLength: 1, maxLength: 30 }).filter((s) => !s.includes(',') && !s.includes('"') && !s.includes('\n') && s.trim() === s && s.trim().length > 0),
            price: fc.float({ min: Math.fround(0.01), max: Math.fround(9999), noNaN: true }),
            brand: fc.constantFrom('DeWalt', 'Bosch', 'Makita', 'Stanley'),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (rows) => {
          const header = 'sku,name_en,price,brand';
          const csvLines = rows.map((r) => `${r.sku},${r.name},${r.price.toFixed(2)},${r.brand}`);
          const csv = [header, ...csvLines].join('\n');

          const { valid, errors } = service.parseCsvForImport(csv);

          expect(valid.length).toBe(rows.length);
          expect(errors.length).toBe(0);

          // Each parsed product should match the input
          for (let i = 0; i < rows.length; i++) {
            expect(valid[i].sku).toBe(rows[i].sku);
            expect(valid[i].name.en).toBe(rows[i].name);
            expect(valid[i].brand).toBe(rows[i].brand);
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  it('rows with missing SKU should produce an error with correct row number', () => {
    fc.assert(
      fc.property(
        fc.nat({ max: 5 }),
        fc.string({ minLength: 1, maxLength: 20 }).filter((s) => !s.includes(',') && !s.includes('\n')),
        (validRowCount, name) => {
          const header = 'sku,name_en,price,brand';
          const validRows = Array.from({ length: validRowCount }, (_, i) => `SKU-${i},Product ${i},10.00,Bosch`);
          // Add an invalid row with empty SKU
          const invalidRow = `,${name},5.00,DeWalt`;
          const csv = [header, ...validRows, invalidRow].join('\n');

          const { errors } = service.parseCsvForImport(csv);

          // Should have at least one error for the invalid row
          const skuError = errors.find((e) => e.field === 'sku');
          expect(skuError).toBeDefined();
          expect(skuError!.row).toBe(validRowCount + 2); // 1-indexed, +1 for header
        }
      ),
      { numRuns: 30 }
    );
  });

  it('rows with invalid price should produce an error', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('abc', '-1', '', 'NaN', 'null'),
        (invalidPrice) => {
          const csv = `sku,name_en,price,brand\nSKU-001,Test Product,${invalidPrice},Bosch`;
          const { errors } = service.parseCsvForImport(csv);

          const priceError = errors.find((e) => e.field === 'price');
          expect(priceError).toBeDefined();
        }
      ),
      { numRuns: 5 }
    );
  });

  it('rows with missing brand should produce an error', () => {
    const csv = 'sku,name_en,price,brand\nSKU-001,Test Product,10.00,';
    const { errors } = service.parseCsvForImport(csv);
    const brandError = errors.find((e) => e.field === 'brand');
    expect(brandError).toBeDefined();
  });

  it('CSV without required headers should produce a header error', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('name_en,price,brand', 'sku,price,brand', 'sku,name_en,brand', 'sku,name_en,price'),
        (incompleteHeader) => {
          const csv = `${incompleteHeader}\nSKU-001,Test,10.00,Bosch`;
          const { errors } = service.parseCsvForImport(csv);
          expect(errors.length).toBeGreaterThan(0);
          expect(errors[0].field).toBe('headers');
        }
      ),
      { numRuns: 4 }
    );
  });
});
