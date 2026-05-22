import type { LeakIndexResult, LeakNode } from "./types";

/**
 * Leak Index: 0 = healthy, 100 = critical leakage relative to MRR.
 * Formula: clamp(round(leakRatio * 120), 0, 100) where leakRatio = totalLeak / mrrIn.
 */
export function computeLeakIndex(
  mrrIn: number,
  nodes: Pick<LeakNode, "amountMonthly">[],
): LeakIndexResult {
  const safeMrr = Math.max(mrrIn, 1);
  const totalLeakMonthly = nodes.reduce((sum, n) => sum + n.amountMonthly, 0);
  const leakRatio = totalLeakMonthly / safeMrr;
  const score = Math.min(100, Math.max(0, Math.round(leakRatio * 120)));

  return {
    score,
    totalLeakMonthly,
    mrrIn: safeMrr,
    leakRatio,
  };
}
