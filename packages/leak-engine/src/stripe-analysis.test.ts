import { describe, expect, it } from "vitest";
import { buildLeakSnapshotFromStripe } from "./stripe-analysis";

describe("buildLeakSnapshotFromStripe", () => {
  it("builds nodes from stripe metrics", () => {
    const snapshot = buildLeakSnapshotFromStripe({
      mrrCents: 2_840_000,
      failedRenewalCents: 124_000,
      failedRenewalCount: 18,
      pastDueCents: 89_000,
      pastDueCount: 11,
      expiringCardCents: 72_000,
      expiringCardCount: 24,
      canceledTrialCents: 54_000,
      canceledTrialCount: 9,
      discountBleedCents: 48_100,
      discountBleedCount: 31,
      involuntarySpikeCents: 42_000,
      involuntarySpikeCount: 6,
    });

    expect(snapshot.mrrIn).toBe(28400);
    expect(snapshot.nodes.length).toBe(6);
    expect(snapshot.leakIndex).toBeGreaterThan(0);
  });
});
