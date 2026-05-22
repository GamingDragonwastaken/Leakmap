import { describe, expect, it } from "vitest";
import { computeLeakIndex } from "./leak-index";
import { getDemoLeakMapSnapshot } from "./demo-data";

describe("computeLeakIndex", () => {
  it("returns 0 when there is no leakage", () => {
    const result = computeLeakIndex(10000, []);
    expect(result.score).toBe(0);
    expect(result.totalLeakMonthly).toBe(0);
  });

  it("caps score at 100 for extreme leakage", () => {
    const result = computeLeakIndex(1000, [{ amountMonthly: 2000 }]);
    expect(result.score).toBe(100);
  });

  it("demo snapshot has expected leak total", () => {
    const demo = getDemoLeakMapSnapshot();
    expect(demo.totalLeakMonthly).toBe(4291);
    expect(demo.leakIndex).toBeGreaterThan(0);
    expect(demo.nodes).toHaveLength(6);
  });
});
