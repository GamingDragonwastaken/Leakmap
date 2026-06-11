import type { LeakIndexResult, LeakNode } from "./types";

/**
 * Leak Index: 0 = healthy, 100 = critical leakage relative to MRR.
 *
 * Piecewise-linear mapping from leak ratio (totalLeak / mrrIn) to score.
 * Anchors chosen so typical indie-SaaS leakage (10–20% of MRR) lands in the
 * 65–90 band — see docs/leak-index.md for the rationale and golden cases.
 */
const SCORE_ANCHORS: ReadonlyArray<readonly [ratio: number, score: number]> = [
  [0, 0],
  [0.02, 15],
  [0.05, 40],
  [0.1, 65],
  [0.2, 90],
  [0.35, 100],
];

export function scoreFromLeakRatio(leakRatio: number): number {
  if (leakRatio <= 0) return 0;
  const last = SCORE_ANCHORS[SCORE_ANCHORS.length - 1];
  if (leakRatio >= last[0]) return last[1];

  for (let i = 1; i < SCORE_ANCHORS.length; i++) {
    const [r1, s1] = SCORE_ANCHORS[i];
    if (leakRatio <= r1) {
      const [r0, s0] = SCORE_ANCHORS[i - 1];
      const t = (leakRatio - r0) / (r1 - r0);
      return Math.round(s0 + t * (s1 - s0));
    }
  }
  return last[1];
}

export type LeakIndexBand = "healthy" | "elevated" | "high" | "critical";

export function leakIndexBand(score: number): LeakIndexBand {
  if (score < 25) return "healthy";
  if (score < 50) return "elevated";
  if (score < 70) return "high";
  return "critical";
}

export function computeLeakIndex(
  mrrIn: number,
  nodes: Pick<LeakNode, "amountMonthly">[],
): LeakIndexResult {
  const safeMrr = Math.max(mrrIn, 1);
  const totalLeakMonthly = nodes.reduce((sum, n) => sum + n.amountMonthly, 0);
  const leakRatio = totalLeakMonthly / safeMrr;
  const score = scoreFromLeakRatio(leakRatio);

  return {
    score,
    totalLeakMonthly,
    mrrIn: safeMrr,
    leakRatio,
  };
}
