import { describe, expect, it } from "vitest";
import { computeLeakIndex, leakIndexBand, scoreFromLeakRatio } from "./leak-index";
import { getDemoLeakMapSnapshot } from "./demo-data";

describe("scoreFromLeakRatio", () => {
  it("maps anchor ratios exactly", () => {
    expect(scoreFromLeakRatio(0)).toBe(0);
    expect(scoreFromLeakRatio(0.02)).toBe(15);
    expect(scoreFromLeakRatio(0.05)).toBe(40);
    expect(scoreFromLeakRatio(0.1)).toBe(65);
    expect(scoreFromLeakRatio(0.2)).toBe(90);
    expect(scoreFromLeakRatio(0.35)).toBe(100);
  });

  it("interpolates between anchors", () => {
    // halfway between 5% (40) and 10% (65)
    expect(scoreFromLeakRatio(0.075)).toBe(53);
  });

  it("clamps extremes", () => {
    expect(scoreFromLeakRatio(-1)).toBe(0);
    expect(scoreFromLeakRatio(5)).toBe(100);
  });
});

describe("leakIndexBand", () => {
  it("assigns bands at thresholds", () => {
    expect(leakIndexBand(0)).toBe("healthy");
    expect(leakIndexBand(24)).toBe("healthy");
    expect(leakIndexBand(25)).toBe("elevated");
    expect(leakIndexBand(49)).toBe("elevated");
    expect(leakIndexBand(50)).toBe("high");
    expect(leakIndexBand(69)).toBe("high");
    expect(leakIndexBand(70)).toBe("critical");
    expect(leakIndexBand(100)).toBe("critical");
  });
});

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

  it("scores typical indie-SaaS leakage in the visceral band (spec golden case)", () => {
    // 15.1% of MRR leaking must NOT read as healthy
    const result = computeLeakIndex(28400, [{ amountMonthly: 4291 }]);
    expect(result.score).toBeGreaterThanOrEqual(70);
    expect(result.score).toBeLessThanOrEqual(85);
    expect(leakIndexBand(result.score)).toBe("critical");
  });

  it("demo snapshot has expected leak total and a consistent score", () => {
    const demo = getDemoLeakMapSnapshot();
    expect(demo.totalLeakMonthly).toBe(4291);
    expect(demo.leakIndex).toBe(78);
    expect(demo.nodes).toHaveLength(6);
  });
});
