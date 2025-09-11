export type MintMetrics = {
  mintCount: number;
  burnCount: number;
  currentMints: number;
  remainingMints: number;
  canMint: boolean;
  isAtLimit: boolean;
};

/**
 * Accepts mintCount and burnCount as bigint | number | undefined
 * and returns normalized metrics.
 */
export function computeMintMetrics(
  mintCountRaw: unknown,
  burnCountRaw: unknown,
  mintLimit: number
): MintMetrics {
  const toNumber = (v: unknown) => {
    if (typeof v === 'bigint') return Number(v);
    if (typeof v === 'number') return v;
    return 0;
  };

  const mintCount = toNumber(mintCountRaw);
  const burnCount = toNumber(burnCountRaw);

  // replicate original logic but clamp negatives to zero
  const bonusMints = Math.floor(Math.max(0, burnCount) / 3) * mintLimit;
  let remainingMints = mintLimit - Math.max(0, mintCount) + bonusMints;
  remainingMints = Math.max(0, remainingMints);

  const currentMints = Math.max(0, mintCount - burnCount);

  const canMint = remainingMints > 0;
  const isAtLimit = remainingMints === 0;

  return {
    mintCount,
    burnCount,
    currentMints,
    remainingMints,
    canMint,
    isAtLimit,
  };
}

export function normalizeBalancesBatch(balancesData: unknown, totalCount: number): number[] {
  if (!Array.isArray(balancesData) || balancesData.length !== totalCount) {
    return new Array(totalCount).fill(0);
  }
  return Array.from({ length: totalCount }, (_, idx) => {
    const v = balancesData[idx];
    if (typeof v === 'bigint') return Number(v);
    if (typeof v === 'number') return v;
    return 0;
  });
}
