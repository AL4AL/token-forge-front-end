import { computeMintMetrics, normalizeBalancesBatch } from '@/lib/mintUtils';

describe('Mint utils test', () => {
  test('computeMintMetrics with bigint inputs', () => {
    const res = computeMintMetrics(2n, 1n, 6);
    // mintCount=2, burnCount=1 -> remaining = 6 - 2 + floor(1/3)*6 = 4
    expect(res.mintCount).toBe(2);
    expect(res.burnCount).toBe(1);
    expect(res.currentMints).toBe(1);
    expect(res.remainingMints).toBe(4);
    expect(res.canMint).toBe(true);
  });

  test('normalizeBalancesBatch handles bigints', () => {
    const input = [1n, 2n, 3n];
    const out = normalizeBalancesBatch(input, 3);
    expect(out).toEqual([1, 2, 3]);
  });

  test('normalizeBalancesBatch protects wrong length', () => {
    const out = normalizeBalancesBatch([1n, 2n], 3);
    expect(out).toEqual([0, 0, 0]);
  });

});
