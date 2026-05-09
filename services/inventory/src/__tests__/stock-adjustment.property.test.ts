/**
 * Property Test: Stock Adjustment Consistency
 * Validates: Requirements 12.2
 *
 * Property 7: When a staff member submits a stock adjustment, the Inventory_Service
 * SHALL update the stock level and log the adjustment.
 *
 * Invariant: After a sequence of adjustments, the final quantity equals
 * initial_quantity + sum(all adjustments).
 */

import * as fc from 'fast-check';
import { InventoryService } from '../service';
import type { StockAdjustmentReason } from '@hardware-store/shared-types';

const reasonArb = fc.constantFrom<StockAdjustmentReason>('received', 'damaged', 'returned', 'sold', 'correction');

describe('Property 7: Stock Adjustment Consistency', () => {
  it('final quantity equals initial + sum of all adjustments', () => {
    fc.assert(
      fc.property(
        fc.nat({ max: 1000 }),
        fc.array(
          fc.record({
            quantity: fc.integer({ min: -50, max: 100 }),
            reason: reasonArb,
          }),
          { minLength: 1, maxLength: 20 }
        ),
        (initialQuantity, adjustments) => {
          const service = new InventoryService();
          const productId = 'prod-1';
          const storeId = 'store-1';

          // Seed initial stock
          service.seedStock({
            productId,
            storeId,
            quantity: initialQuantity,
            reserved: 0,
            available: initialQuantity,
            storageLocation: 'A1',
            threshold: 5,
            lastUpdated: new Date(),
          });

          // Apply adjustments, tracking which ones succeed
          let expectedQuantity = initialQuantity;
          for (const adj of adjustments) {
            const newExpected = expectedQuantity + adj.quantity;
            if (newExpected < 0) {
              // Should throw - stock can't go negative
              expect(() =>
                service.adjustStock({
                  productId,
                  storeId,
                  quantity: adj.quantity,
                  reason: adj.reason,
                  staffId: 'staff-1',
                })
              ).toThrow();
            } else {
              const result = service.adjustStock({
                productId,
                storeId,
                quantity: adj.quantity,
                reason: adj.reason,
                staffId: 'staff-1',
              });
              expectedQuantity = newExpected;
              expect(result.quantity).toBe(expectedQuantity);
            }
          }

          // Final check
          const finalStock = service.getStockLevel(productId, storeId);
          expect(finalStock.quantity).toBe(expectedQuantity);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('stock quantity can never go negative', () => {
    fc.assert(
      fc.property(
        fc.nat({ max: 100 }),
        fc.integer({ min: -200, max: -1 }),
        (initialQuantity, negativeAdjustment) => {
          const service = new InventoryService();
          const productId = 'prod-1';
          const storeId = 'store-1';

          service.seedStock({
            productId,
            storeId,
            quantity: initialQuantity,
            reserved: 0,
            available: initialQuantity,
            storageLocation: 'A1',
            threshold: 5,
            lastUpdated: new Date(),
          });

          if (initialQuantity + negativeAdjustment < 0) {
            expect(() =>
              service.adjustStock({
                productId,
                storeId,
                quantity: negativeAdjustment,
                reason: 'sold',
                staffId: 'staff-1',
              })
            ).toThrow();
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
