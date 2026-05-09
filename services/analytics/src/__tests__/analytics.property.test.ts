/**
 * Property Tests: Analytics
 * Property 29: Sales Report Total Consistency (Requirements 21.1)
 * Property 30: Product Ranking Order (Requirements 21.2)
 */

import * as fc from 'fast-check';
import { AnalyticsService, type SalesEntry } from '../service';

const salesEntryArb: fc.Arbitrary<SalesEntry> = fc.record({
  orderId: fc.uuid(),
  productId: fc.uuid(),
  productName: fc.string({ minLength: 1, maxLength: 20 }),
  category: fc.constantFrom('tools', 'paint', 'plumbing', 'electrical'),
  quantity: fc.integer({ min: 1, max: 100 }),
  revenue: fc.integer({ min: 100, max: 100000 }).map((n) => n / 100),
  date: fc.date({ min: new Date('2025-01-01'), max: new Date('2025-12-31') }),
  storeId: fc.constantFrom('store-1', 'store-2'),
});

describe('Property 29: Sales Report Total Consistency', () => {
  it('totalRevenue should equal sum of all entry revenues in the report', () => {
    fc.assert(
      fc.property(
        fc.array(salesEntryArb, { minLength: 1, maxLength: 30 }),
        (entries) => {
          const service = new AnalyticsService();
          service.seedSalesData(entries);

          const report = service.getSalesReport({
            dateFrom: new Date('2025-01-01'),
            dateTo: new Date('2025-12-31'),
          });

          const expectedTotal = report.entries.reduce((sum, e) => sum + e.revenue, 0);
          expect(report.totalRevenue).toBeCloseTo(expectedTotal, 2);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('filtered report should only contain entries matching the filter', () => {
    fc.assert(
      fc.property(
        fc.array(salesEntryArb, { minLength: 5, maxLength: 30 }),
        fc.constantFrom('tools', 'paint', 'plumbing', 'electrical'),
        (entries, category) => {
          const service = new AnalyticsService();
          service.seedSalesData(entries);

          const report = service.getSalesReport({
            dateFrom: new Date('2025-01-01'),
            dateTo: new Date('2025-12-31'),
            category,
          });

          for (const entry of report.entries) {
            expect(entry.category).toBe(category);
          }
        }
      ),
      { numRuns: 30 }
    );
  });
});

describe('Property 30: Product Ranking Order', () => {
  it('top products should be sorted in descending order by quantity', () => {
    fc.assert(
      fc.property(
        fc.array(salesEntryArb, { minLength: 3, maxLength: 30 }),
        (entries) => {
          const service = new AnalyticsService();
          // Force all entries to same store for ranking
          const storeEntries = entries.map((e) => ({ ...e, storeId: 'store-1' }));
          service.seedSalesData(storeEntries);

          const ranking = service.getTopProducts('store-1', new Date('2025-01-01'), new Date('2025-12-31'));

          // Verify descending order
          for (let i = 1; i < ranking.length; i++) {
            expect(ranking[i - 1].totalQuantity).toBeGreaterThanOrEqual(ranking[i].totalQuantity);
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  it('slow-moving products should be sorted in ascending order by quantity', () => {
    fc.assert(
      fc.property(
        fc.array(salesEntryArb, { minLength: 3, maxLength: 30 }),
        (entries) => {
          const service = new AnalyticsService();
          const storeEntries = entries.map((e) => ({ ...e, storeId: 'store-1' }));
          service.seedSalesData(storeEntries);

          const ranking = service.getSlowMovingProducts('store-1', new Date('2025-01-01'), new Date('2025-12-31'));

          for (let i = 1; i < ranking.length; i++) {
            expect(ranking[i - 1].totalQuantity).toBeLessThanOrEqual(ranking[i].totalQuantity);
          }
        }
      ),
      { numRuns: 50 }
    );
  });
});
