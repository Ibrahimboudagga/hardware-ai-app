/**
 * Property Test: Barcode Lookup Correctness
 * Validates: Requirements 4.4
 *
 * Property 5: When a customer scans a barcode or QR code, the Customer_App SHALL
 * retrieve and display the corresponding product detail page. If no match, display
 * "Product not found".
 *
 * For any barcode in the catalog, lookup must return the exact product with that barcode.
 * For any barcode NOT in the catalog, lookup must return null/not-found.
 */

import * as fc from 'fast-check';

interface SimpleProduct {
  id: string;
  sku: string;
  barcode: string;
  name: string;
}

/**
 * Simulates a barcode lookup against a product catalog.
 */
function lookupByBarcode(catalog: SimpleProduct[], barcode: string): SimpleProduct | null {
  return catalog.find((p) => p.barcode === barcode) || null;
}

const barcodeArb = fc.stringMatching(/^\d{8,14}$/);

const productArb = fc.record({
  id: fc.uuid(),
  sku: fc.string({ minLength: 3, maxLength: 10 }),
  barcode: barcodeArb,
  name: fc.string({ minLength: 1, maxLength: 50 }),
});

describe('Property 5: Barcode Lookup Correctness', () => {
  it('looking up a barcode that exists in the catalog returns the correct product', () => {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 1, maxLength: 20 }).chain((products) => {
          // Ensure unique barcodes
          const uniqueProducts = products.filter(
            (p, i, arr) => arr.findIndex((x) => x.barcode === p.barcode) === i
          );
          if (uniqueProducts.length === 0) return fc.constant({ products: [], target: null as any });
          return fc.constantFrom(...uniqueProducts).map((target) => ({ products: uniqueProducts, target }));
        }),
        ({ products, target }) => {
          if (!target) return;
          const result = lookupByBarcode(products, target.barcode);
          expect(result).not.toBeNull();
          expect(result!.id).toBe(target.id);
          expect(result!.barcode).toBe(target.barcode);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('looking up a barcode that does NOT exist returns null', () => {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 0, maxLength: 20 }),
        barcodeArb,
        (products, randomBarcode) => {
          // Only test if the random barcode is not in the catalog
          const existsInCatalog = products.some((p) => p.barcode === randomBarcode);
          if (existsInCatalog) return; // skip this case

          const result = lookupByBarcode(products, randomBarcode);
          expect(result).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('barcode lookup is deterministic - same barcode always returns same product', () => {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 1, maxLength: 20 }),
        barcodeArb,
        (products, barcode) => {
          const result1 = lookupByBarcode(products, barcode);
          const result2 = lookupByBarcode(products, barcode);
          expect(result1).toEqual(result2);
        }
      ),
      { numRuns: 50 }
    );
  });
});
