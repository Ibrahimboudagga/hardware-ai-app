/**
 * Property Test: Order Status Transition Validity
 * Validates: Requirements 17.2
 *
 * Property 14: Order status transitions must follow the defined state machine.
 * Invalid transitions must be rejected.
 */

import * as fc from 'fast-check';
import { OrderService, VALID_TRANSITIONS } from '../service';
import type { OrderStatus } from '@hardware-store/shared-types';

const ALL_STATUSES: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled', 'refunded'];

function createTestOrder(status: OrderStatus) {
  return {
    id: 'order-test',
    userId: 'user-1',
    items: [{ id: 'item-1', productId: 'prod-1', name: { en: 'Test', ar: '', fr: '' }, price: 10, quantity: 1, imageUrl: '' }],
    status,
    fulfillment: 'click_collect' as const,
    storeId: 'store-1',
    subtotal: 10,
    discount: 0,
    deliveryFee: 0,
    total: 10,
    paymentMethod: 'card' as const,
    paymentStatus: 'paid' as const,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

describe('Property 14: Order Status Transition Validity', () => {
  it('valid transitions should succeed', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_STATUSES),
        (fromStatus) => {
          const validTargets = VALID_TRANSITIONS[fromStatus];
          if (validTargets.length === 0) return; // No valid transitions from this state

          for (const toStatus of validTargets) {
            const service = new OrderService();
            service.seedOrder(createTestOrder(fromStatus));

            const updated = service.updateOrderStatus('order-test', toStatus);
            expect(updated.status).toBe(toStatus);
          }
        }
      ),
      { numRuns: ALL_STATUSES.length }
    );
  });

  it('invalid transitions should be rejected', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_STATUSES),
        fc.constantFrom(...ALL_STATUSES),
        (fromStatus, toStatus) => {
          const validTargets = VALID_TRANSITIONS[fromStatus];
          if (validTargets.includes(toStatus)) return; // Skip valid transitions
          if (fromStatus === toStatus) return; // Skip same-state

          const service = new OrderService();
          service.seedOrder(createTestOrder(fromStatus));

          expect(() => service.updateOrderStatus('order-test', toStatus)).toThrow();
        }
      ),
      { numRuns: 50 }
    );
  });

  it('cancelled and refunded are terminal states (no transitions out)', () => {
    fc.assert(
      fc.property(
        fc.constantFrom<OrderStatus>('cancelled', 'refunded'),
        fc.constantFrom(...ALL_STATUSES.filter((s) => s !== 'cancelled' && s !== 'refunded')),
        (terminalStatus, targetStatus) => {
          const service = new OrderService();
          service.seedOrder(createTestOrder(terminalStatus));

          expect(() => service.updateOrderStatus('order-test', targetStatus)).toThrow();
        }
      ),
      { numRuns: 20 }
    );
  });
});
