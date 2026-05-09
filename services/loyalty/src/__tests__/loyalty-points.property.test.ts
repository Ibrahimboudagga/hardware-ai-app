/**
 * Property Tests: Loyalty Points
 * Property 11: Loyalty Points Proportionality (Requirements 9.1)
 * Property 12: Loyalty Points Adjustment Consistency (Requirements 18.3)
 */

import * as fc from 'fast-check';
import { LoyaltyService, POINTS_PER_DOLLAR } from '../service';

describe('Property 11: Loyalty Points Proportionality', () => {
  it('points awarded should be proportional to purchase amount', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100000 }).map((n) => n / 100),
        (amount) => {
          const service = new LoyaltyService();
          const balance = service.awardPoints('user-1', amount);
          const expectedPoints = Math.floor(amount * POINTS_PER_DOLLAR);
          expect(balance.points).toBe(expectedPoints);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('multiple purchases accumulate points correctly', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 1, max: 10000 }).map((n) => n / 100), { minLength: 1, maxLength: 10 }),
        (amounts) => {
          const service = new LoyaltyService();
          for (const amount of amounts) {
            service.awardPoints('user-1', amount);
          }
          const balance = service.getBalance('user-1');
          const expectedTotal = amounts.reduce((sum, a) => sum + Math.floor(a * POINTS_PER_DOLLAR), 0);
          expect(balance.points).toBe(expectedTotal);
          expect(balance.lifetimePoints).toBe(expectedTotal);
        }
      ),
      { numRuns: 50 }
    );
  });
});

describe('Property 12: Loyalty Points Adjustment Consistency', () => {
  it('admin adjustment should change balance by exactly the adjustment amount', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 10000 }),
        fc.integer({ min: -5000, max: 5000 }),
        (initialPoints, adjustment) => {
          const service = new LoyaltyService();
          service.seedBalance({
            userId: 'user-1',
            points: initialPoints,
            tier: 'bronze',
            lifetimePoints: initialPoints,
            pointsToNextTier: 1000,
          });

          const newBalance = initialPoints + adjustment;
          if (newBalance < 0) {
            expect(() => service.adjustPoints('user-1', adjustment, 'test', 'admin-1')).toThrow();
          } else {
            const result = service.adjustPoints('user-1', adjustment, 'test', 'admin-1');
            expect(result.points).toBe(newBalance);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
