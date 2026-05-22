# Leak Index Specification

## Definition

**Leak Index** is a single score from **0** (healthy) to **100** (critical) summarizing how much MRR is leaking per month relative to gross MRR in.

## Formula

```
totalLeakMonthly = sum(leakNode.amountMonthly)
leakRatio = totalLeakMonthly / max(mrrIn, 1)
leakIndex = clamp(round(leakRatio * 120), 0, 100)
```

The `120` coefficient makes typical indie SaaS leakage (10–20% of MRR) land in a visceral 50–80 band without saturating too early.

## Example (demo data)

| Input | Value |
|-------|-------|
| mrrIn | $28,400 |
| totalLeakMonthly | $4,291 |
| leakRatio | ~15.1% |
| leakIndex | **73** |

## Leak categories (v1)

1. `failed_renewal`
2. `past_due`
3. `expiring_card`
4. `canceled_trial`
5. `discount_bleed`
6. `involuntary_spike`

## Tests

Golden cases in `packages/leak-engine/src/leak-index.test.ts`.
