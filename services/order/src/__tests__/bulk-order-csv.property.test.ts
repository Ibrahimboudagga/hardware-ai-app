/**
 * Property Test: CSV Bulk Order Parsing
 * Validates: Requirements 10.3
 *
 * Property 19: When a trade account user uploads a CSV file, the Order_Service
 * SHALL parse the file and create a bulk order with the specified products and quantities.
 */

import * as fc from 'fast-check';
import { OrderService } from '../service';

describe('Property 19: CSV Bulk Order Parsing', () => {
  it('valid CSV rows should be parsed with correct SKU and quantity', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            sku: fc.stringMatching(/^[A-Z]{2,4}-\d{3,5}$/),
            quantity: fc.integer({ min: 1, max: 1000 }),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (rows) => {
          const service = new OrderService();
          const header = 'sku,quantity';
          const csvLines = rows.map((r) => `${r.sku},${r.quantity}`);
          const csv = [header, ...csvLines].join('\n');

          const { items, errors } = service.parseBulkOrderCsv(csv);

          expect(errors.length).toBe(0);
          expect(items.length).toBe(rows.length);

          for (let i = 0; i < rows.length; i++) {
            expect(items[i].sku).toBe(rows[i].sku);
            expect(items[i].quantity).toBe(rows[i].quantity);
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  it('rows with invalid quantity should produce errors', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('0', '-1', 'abc', '', 'null'),
        (invalidQty) => {
          const service = new OrderService();
          const csv = `sku,quantity\nSKU-001,${invalidQty}`;
          const { errors } = service.parseBulkOrderCsv(csv);
          expect(errors.length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 5 }
    );
  });

  it('rows with missing SKU should produce errors', () => {
    const service = new OrderService();
    const csv = 'sku,quantity\n,5';
    const { errors } = service.parseBulkOrderCsv(csv);
    expect(errors.length).toBeGreaterThan(0);
  });
});
