/**
 * Property Test: Cart Total Invariant
 * Validates: Requirements 7.1, 7.2
 *
 * Property 1: The cart total SHALL always equal the sum of (price × quantity)
 * for all items in the cart, minus any applied discount.
 */

import * as fc from 'fast-check';
import { OrderService } from '../service';

describe('Property 1: Cart Total Invariant', () => {
  it('cart total equals sum of (price * quantity) for all items', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            productId: fc.uuid(),
            price: fc.integer({ min: 1, max: 10000 }).map((n) => n / 100),
            quantity: fc.integer({ min: 1, max: 20 }),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (items) => {
          const service = new OrderService();
          const userId = 'user-1';

          for (const item of items) {
            service.addToCart(
              userId,
              { productId: item.productId, quantity: item.quantity },
              { name: { en: 'Test', ar: '', fr: '' }, price: item.price, imageUrl: '' }
            );
          }

          const cart = service.getCart(userId);
          const expectedSubtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

          expect(cart.subtotal).toBeCloseTo(expectedSubtotal, 2);
          expect(cart.total).toBeCloseTo(expectedSubtotal - cart.discount, 2);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('removing an item recalculates the total correctly', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            productId: fc.uuid(),
            price: fc.integer({ min: 100, max: 5000 }).map((n) => n / 100),
            quantity: fc.integer({ min: 1, max: 5 }),
          }),
          { minLength: 2, maxLength: 8 }
        ),
        (items) => {
          const service = new OrderService();
          const userId = 'user-1';

          for (const item of items) {
            service.addToCart(
              userId,
              { productId: item.productId, quantity: item.quantity },
              { name: { en: 'Test', ar: '', fr: '' }, price: item.price, imageUrl: '' }
            );
          }

          const cartBefore = service.getCart(userId);
          if (cartBefore.items.length === 0) return;

          // Remove first item
          const removedItem = cartBefore.items[0];
          service.removeFromCart(userId, removedItem.id);

          const cartAfter = service.getCart(userId);
          const expectedSubtotal = cartAfter.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

          expect(cartAfter.subtotal).toBeCloseTo(expectedSubtotal, 2);
          expect(cartAfter.total).toBeCloseTo(expectedSubtotal - cartAfter.discount, 2);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('updating quantity recalculates the total correctly', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 5000 }).map((n) => n / 100),
        fc.integer({ min: 1, max: 10 }),
        fc.integer({ min: 1, max: 10 }),
        (price, initialQty, newQty) => {
          const service = new OrderService();
          const userId = 'user-1';

          service.addToCart(
            userId,
            { productId: 'prod-1', quantity: initialQty },
            { name: { en: 'Test', ar: '', fr: '' }, price, imageUrl: '' }
          );

          const cart = service.getCart(userId);
          const itemId = cart.items[0].id;
          service.updateCartItem(userId, itemId, newQty);

          const updatedCart = service.getCart(userId);
          expect(updatedCart.subtotal).toBeCloseTo(price * newQty, 2);
          expect(updatedCart.total).toBeCloseTo(price * newQty, 2);
        }
      ),
      { numRuns: 50 }
    );
  });
});
