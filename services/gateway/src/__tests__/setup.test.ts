import * as fc from 'fast-check';

describe('Testing infrastructure', () => {
  it('should run a basic Jest test', () => {
    expect(1 + 1).toBe(2);
  });

  it('should support fast-check property-based testing', () => {
    fc.assert(
      fc.property(fc.integer(), fc.integer(), (a, b) => {
        expect(a + b).toBe(b + a);
      })
    );
  });
});
