/**
 * Property Test: Low-Stock Alert Generation
 * Validates: Requirements 12.3, 16.2, 16.3
 *
 * Property 8: When a product stock level falls below the configured threshold,
 * the Inventory_Service SHALL generate a low-stock alert. When it reaches zero,
 * an out-of-stock alert is generated.
 */

import * as fc from 'fast-check';
import { InventoryService } from '../service';

describe('Property 8: Low-Stock Alert Generation', () => {
  it('should generate low_stock alert when quantity is below threshold but > 0', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 1, max: 50 }),
        (threshold, belowAmount) => {
          const quantity = Math.max(1, threshold - belowAmount);
          if (quantity >= threshold || quantity <= 0) return; // skip invalid cases

          const service = new InventoryService();
          service.seedStock({
            productId: 'prod-1',
            storeId: 'store-1',
            quantity,
            reserved: 0,
            available: quantity,
            storageLocation: 'A1',
            threshold,
            lastUpdated: new Date(),
          });

          const alertType = service.checkAlert('prod-1', 'store-1');
          expect(alertType).toBe('low_stock');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should generate out_of_stock alert when quantity is zero', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100 }),
        (threshold) => {
          const service = new InventoryService();
          service.seedStock({
            productId: 'prod-1',
            storeId: 'store-1',
            quantity: 0,
            reserved: 0,
            available: 0,
            storageLocation: 'A1',
            threshold,
            lastUpdated: new Date(),
          });

          const alertType = service.checkAlert('prod-1', 'store-1');
          expect(alertType).toBe('out_of_stock');
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should NOT generate alert when quantity is above threshold', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 50 }),
        fc.integer({ min: 1, max: 100 }),
        (threshold, aboveAmount) => {
          const quantity = threshold + aboveAmount;

          const service = new InventoryService();
          service.seedStock({
            productId: 'prod-1',
            storeId: 'store-1',
            quantity,
            reserved: 0,
            available: quantity,
            storageLocation: 'A1',
            threshold,
            lastUpdated: new Date(),
          });

          const alertType = service.checkAlert('prod-1', 'store-1');
          expect(alertType).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('getLowStockAlerts returns all products below threshold for a store', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            productId: fc.uuid(),
            quantity: fc.integer({ min: 0, max: 20 }),
            threshold: fc.integer({ min: 5, max: 15 }),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (products) => {
          const service = new InventoryService();
          const storeId = 'store-1';

          for (const p of products) {
            service.seedStock({
              productId: p.productId,
              storeId,
              quantity: p.quantity,
              reserved: 0,
              available: p.quantity,
              storageLocation: 'A1',
              threshold: p.threshold,
              lastUpdated: new Date(),
            });
          }

          const alerts = service.getLowStockAlerts(storeId);
          const expectedAlertCount = products.filter((p) => p.quantity <= p.threshold).length;
          expect(alerts.length).toBe(expectedAlertCount);

          // Every alert should have quantity <= threshold
          for (const alert of alerts) {
            expect(alert.currentLevel).toBeLessThanOrEqual(alert.threshold);
          }
        }
      ),
      { numRuns: 50 }
    );
  });
});
