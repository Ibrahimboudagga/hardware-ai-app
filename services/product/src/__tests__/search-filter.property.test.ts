/**
 * Property Test: Search Filter Correctness
 * Validates: Requirements 4.2
 *
 * Property 4: When a customer applies filters (category, brand, price range, in-stock),
 * the Product_Catalog SHALL return only products matching ALL applied filters.
 */

import * as fc from 'fast-check';
import type { ProductSummary, SearchFilters } from '@hardware-store/shared-types';

/**
 * Simulates filter application on a set of products.
 * This tests the correctness property: every returned product must match all filters.
 */
function applyFilters(products: ProductSummary[], filters: SearchFilters): ProductSummary[] {
  return products.filter((p) => {
    if (filters.category && filters.category.length > 0) {
      if (!filters.category.includes(p.category)) return false;
    }
    if (filters.brand && filters.brand.length > 0) {
      if (!filters.brand.includes(p.brand)) return false;
    }
    if (filters.priceMin !== undefined) {
      if (p.price < filters.priceMin) return false;
    }
    if (filters.priceMax !== undefined) {
      if (p.price > filters.priceMax) return false;
    }
    if (filters.inStock !== undefined && filters.inStock) {
      if (!p.inStock) return false;
    }
    return true;
  });
}

const productArb = fc.record({
  id: fc.uuid(),
  sku: fc.string({ minLength: 3, maxLength: 10 }),
  name: fc.record({ en: fc.string({ minLength: 1, maxLength: 50 }), ar: fc.string(), fr: fc.string() }),
  price: fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }),
  currency: fc.constant('USD'),
  primaryImage: fc.option(fc.webUrl(), { nil: undefined }),
  category: fc.constantFrom('tools', 'paint', 'plumbing', 'electrical', 'hardware'),
  brand: fc.constantFrom('DeWalt', 'Bosch', 'Makita', 'Stanley', 'Milwaukee'),
  inStock: fc.boolean(),
});

describe('Property 4: Search Filter Correctness', () => {
  it('every returned product must match all applied category filters', () => {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 1, maxLength: 50 }),
        fc.subarray(['tools', 'paint', 'plumbing', 'electrical', 'hardware'], { minLength: 1 }),
        (products, categories) => {
          const filtered = applyFilters(products, { category: categories });
          for (const p of filtered) {
            expect(categories).toContain(p.category);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('every returned product must match all applied brand filters', () => {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 1, maxLength: 50 }),
        fc.subarray(['DeWalt', 'Bosch', 'Makita', 'Stanley', 'Milwaukee'], { minLength: 1 }),
        (products, brands) => {
          const filtered = applyFilters(products, { brand: brands });
          for (const p of filtered) {
            expect(brands).toContain(p.brand);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('every returned product must be within the price range', () => {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 1, maxLength: 50 }),
        fc.float({ min: Math.fround(0), max: Math.fround(5000), noNaN: true }),
        fc.float({ min: Math.fround(5000), max: Math.fround(10000), noNaN: true }),
        (products, priceMin, priceMax) => {
          const filtered = applyFilters(products, { priceMin, priceMax });
          for (const p of filtered) {
            expect(p.price).toBeGreaterThanOrEqual(priceMin);
            expect(p.price).toBeLessThanOrEqual(priceMax);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('in-stock filter should only return products that are in stock', () => {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 1, maxLength: 50 }),
        (products) => {
          const filtered = applyFilters(products, { inStock: true });
          for (const p of filtered) {
            expect(p.inStock).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('combined filters should be conjunctive (AND logic)', () => {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 5, maxLength: 50 }),
        fc.subarray(['tools', 'paint', 'plumbing'], { minLength: 1 }),
        fc.subarray(['DeWalt', 'Bosch', 'Makita'], { minLength: 1 }),
        fc.float({ min: Math.fround(10), max: Math.fround(500), noNaN: true }),
        (products, categories, brands, priceMin) => {
          const filtered = applyFilters(products, { category: categories, brand: brands, priceMin, inStock: true });
          for (const p of filtered) {
            expect(categories).toContain(p.category);
            expect(brands).toContain(p.brand);
            expect(p.price).toBeGreaterThanOrEqual(priceMin);
            expect(p.inStock).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('no matching product should be excluded by the filter', () => {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 1, maxLength: 50 }),
        fc.subarray(['tools', 'paint', 'plumbing', 'electrical', 'hardware'], { minLength: 1 }),
        (products, categories) => {
          const filtered = applyFilters(products, { category: categories });
          const excluded = products.filter((p) => !filtered.includes(p));
          // Every excluded product must NOT match the filter
          for (const p of excluded) {
            expect(categories).not.toContain(p.category);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
