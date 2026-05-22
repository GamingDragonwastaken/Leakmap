# Why not just Stripe?

## Objection

"Stripe already retries failed payments."

## Answer

Correct for **one** leak type. Stripe Smart Retries recover ~**35%** of failed payments (industry benchmarks, 2025–2026 aggregate data).

LeakMap addresses **visibility + action** across leaks:

| Leak | Stripe native dashboard |
|------|-------------------------|
| Failed renewals | Partial (no $-weighted map) |
| Past-due AR | Scattered |
| Expiring cards (30d) | Not proactive |
| Discount/coupon bleed | No |
| Trial → paid loss | Limited |

**Incremental value:** Founders see **$4,291/mo across 6 sources** in one map, not six tabs. Recovery sequences layer on retries (target 50–55%+ with email dunning vs 35% retries-only).

## For acquirer pitch

Position as **revenue forensics layer** on Stripe — acquirable by dunning incumbents, Stripe app marketplace operators, or indie SaaS rollups.
