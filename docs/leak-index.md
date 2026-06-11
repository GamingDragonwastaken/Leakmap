# Leak Index Specification

## Definition

**Leak Index** is a single score from **0** (healthy) to **100** (critical) summarizing how much MRR is leaking per month relative to gross MRR in.

## Formula

```
totalLeakMonthly = sum(leakNode.amountMonthly)
leakRatio = totalLeakMonthly / max(mrrIn, 1)
leakIndex = piecewiseLinear(leakRatio) over anchors:
  (0%, 0) (2%, 15) (5%, 40) (10%, 65) (20%, 90) (35%+, 100)
```

The anchors make typical indie-SaaS leakage (10–20% of MRR) land in a visceral
65–90 band without saturating too early, while genuinely healthy accounts
(≤2%) stay under 15.

> History: v1 shipped `round(leakRatio * 120)`, which scored 15% leakage as a
> "healthy" 18 — contradicting both this spec's intent and the per-node
> severity labels. Replaced 2026-06-11 with the piecewise mapping above.

## Bands

| Score | Band | Gauge color |
|-------|------|-------------|
| 0–24 | healthy | mint |
| 25–49 | elevated | amber |
| 50–69 | high | amber |
| 70–100 | critical | coral |

Bands are exported from the engine (`leakIndexBand`) so UI and engine can
never disagree.

## Example (demo data)

| Input | Value |
|-------|-------|
| mrrIn | $28,400 |
| totalLeakMonthly | $4,291 |
| leakRatio | ~15.1% |
| leakIndex | **78** (critical) |

## Leak categories (v1)

1. `failed_renewal` — measured (open invoices with failed payment attempts)
2. `past_due` — measured (unpaid invoices past due, not in retry)
3. `expiring_card` — projected (subscription value whose card expires ≤30d)
4. `canceled_trial` — measured (trials that canceled in the last 30d)
5. `discount_bleed` — measured (active discounts on live subscriptions)
6. `involuntary_spike` — measured (subscriptions canceled by payment failure, last 30d)

Each node carries a `basis` of `measured` or `projected`; projected numbers
are always labeled in the UI. No category is ever estimated from a flat
percentage of MRR.

## Tests

Golden cases in `packages/leak-engine/src/leak-index.test.ts`.
