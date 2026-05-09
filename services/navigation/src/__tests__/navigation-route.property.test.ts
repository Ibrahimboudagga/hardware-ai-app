/**
 * Property Test: Navigation Route Validity
 * Validates: Requirements 8.1
 *
 * Property 23: Routes must have non-negative distance and time,
 * and must end at the target aisle.
 */

import * as fc from 'fast-check';
import { NavigationService } from '../service';
import type { StoreMap, AisleInfo } from '@hardware-store/shared-types';

const aisleArb: fc.Arbitrary<AisleInfo> = fc.record({
  id: fc.uuid(),
  label: fc.stringMatching(/^[A-Z]\d{1,2}$/),
  position: fc.record({
    x: fc.integer({ min: 0, max: 500 }),
    y: fc.integer({ min: 0, max: 500 }),
    width: fc.integer({ min: 20, max: 100 }),
    height: fc.integer({ min: 20, max: 100 }),
  }),
  categories: fc.constant([]),
});

describe('Property 23: Navigation Route Validity', () => {
  it('route distance should always be non-negative', () => {
    fc.assert(
      fc.property(
        fc.array(aisleArb, { minLength: 1, maxLength: 10 }),
        fc.integer({ min: 0, max: 500 }),
        fc.integer({ min: 0, max: 500 }),
        (aisles, fromX, fromY) => {
          const service = new NavigationService();
          const storeMap: StoreMap = {
            storeId: 'store-1',
            imageUrl: 'http://example.com/map.png',
            aisles,
            dimensions: { width: 600, height: 600 },
            scale: 0.05, // 0.05 meters per pixel
          };
          service.seedStoreMap(storeMap);

          const targetAisle = aisles[0];
          const route = service.calculateRoute('store-1', { x: fromX, y: fromY }, targetAisle.id);

          expect(route.distance).toBeGreaterThanOrEqual(0);
          expect(route.estimatedTime).toBeGreaterThanOrEqual(0);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('route to non-existent aisle should return empty route', () => {
    fc.assert(
      fc.property(
        fc.array(aisleArb, { minLength: 1, maxLength: 5 }),
        fc.uuid(),
        (aisles, nonExistentAisleId) => {
          // Ensure the ID doesn't match any aisle
          const existingIds = aisles.map((a) => a.id);
          if (existingIds.includes(nonExistentAisleId)) return;

          const service = new NavigationService();
          service.seedStoreMap({
            storeId: 'store-1',
            imageUrl: 'http://example.com/map.png',
            aisles,
            dimensions: { width: 600, height: 600 },
            scale: 0.05,
          });

          const route = service.calculateRoute('store-1', { x: 0, y: 0 }, nonExistentAisleId);
          expect(route.distance).toBe(0);
        }
      ),
      { numRuns: 30 }
    );
  });

  it('route instructions should end with arrive direction', () => {
    fc.assert(
      fc.property(
        fc.array(aisleArb, { minLength: 1, maxLength: 5 }),
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 100 }),
        (aisles, fromX, fromY) => {
          const service = new NavigationService();
          service.seedStoreMap({
            storeId: 'store-1',
            imageUrl: 'http://example.com/map.png',
            aisles,
            dimensions: { width: 600, height: 600 },
            scale: 0.05,
          });

          const route = service.calculateRoute('store-1', { x: fromX, y: fromY }, aisles[0].id);
          if (route.instructions.length > 0) {
            const lastInstruction = route.instructions[route.instructions.length - 1];
            expect(lastInstruction.direction).toBe('arrive');
          }
        }
      ),
      { numRuns: 30 }
    );
  });
});
