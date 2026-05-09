/**
 * Property Test: Promotion Discount Calculation
 * Validates: Requirements 20.2
 *
 * Property 21: When a promotion is applied, the discount must be calculated
 * correctly based on the discount type and never exceed the cart subtotal.
 */

import * as fc from 'fast-check';
import { OrderService } from '../service';
import type { Promotion } from '@hardware-store/shared-types';

function createTestPromotion(overrides: Partial<Promotion> = {}): Promotion {
  return {
    id: 'promo-test',
    title: { en: 'Test Promo', ar: '', fr: '' },
    description: { en: 'Test', ar: '', fr: '' },
    discountType: 'percentage',
    discountValue: 10,
    validFrom: new Date(Date.now() - 86400000),
    validTo: new Date(Date.now() + 86400000),
    usageCount: 0,
    isActive: true,
    ...overrides,
  };
}

describe('Property 21: Promotion Discount Calculation', () => {
  it('percentage discount should never exceed cart subtotal', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 100, max: 100000 }).map((n) => n / 100),
        fc.integer({ min: 1, max: 10 }),
        (percentage, price, quantity) => {
          const service = new OrderService();
          const userId = 'user-1';

          service.addToCart(
            userId,
            { productId: 'prod-1', quantity },
            { name: { en: 'Test', ar: '', fr: '' }, price, imageUrl: '' }
          );

          service.seedPromotion(createTestPromotion({
            discountType: 'percentage',
            discountValue: percentage,
          }));

          const cart = service.applyPromotion(userId, 'promo-test');
          expect(cart.discount).toBeLessThanOrEqual(cart.subtotal);
          expect(cart.discount).toBeGreaterThanOrEqual(0);
          expect(cart.total).toBeGreaterThanOrEqual(0);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('percentage discount with max cap should respect the cap', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 50, max: 100 }),
        fc.integer({ min: 1000, max: 50000 }).map((n) => n / 100),
        fc.integer({ min: 100, max: 5000 }).map((n) => n / 100),
        (percentage, price, maxDiscount) => {
          const service = new OrderService();
          const userId = 'user-1';

          service.addToCart(
            userId,
            { productId: 'prod-1', quantity: 5 },
            { name: { en: 'Test', ar: '', fr: '' }, price, imageUrl: '' }
          );

          service.seedPromotion(createTestPromotion({
            discountType: 'percentage',
            discountValue: percentage,
            maxDiscount,
          }));

          const cart = service.applyPromotion(userId, 'promo-test');
          expect(cart.discount).toBeLessThanOrEqual(maxDiscount);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('fixed discount should never exceed cart subtotal', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 100000 }).map((n) => n / 100),
        fc.integer({ min: 100, max: 50000 }).map((n) => n / 100),
        (price, fixedDiscount) => {
          const service = new OrderService();
          const userId = 'user-1';

          service.addToCart(
            userId,
            { productId: 'prod-1', quantity: 1 },
            { name: { en: 'Test', ar: '', fr: '' }, price, imageUrl: '' }
          );

          service.seedPromotion(createTestPromotion({
            discountType: 'fixed',
            discountValue: fixedDiscount,
          }));

          const cart = service.applyPromotion(userId, 'promo-test');
          expect(cart.discount).toBeLessThanOrEqual(cart.subtotal);
          expect(cart.total).toBeGreaterThanOrEqual(0);
        }
      ),
      { numRuns: 50 }
    );
  });
});
