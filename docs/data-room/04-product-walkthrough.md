# 04 — Product Walkthrough

What a buyer (or user) actually gets, surface by surface. Current as of 2026-06-11.

## Public surfaces

| Route | What it does |
|-------|--------------|
| `/` | Landing: live demo flow visual, honest range-based ROI calculator, comparison table, FAQ, waitlist |
| `/demo` | Full interactive dashboard on a deterministic sample workspace — no account needed |
| `/sale` | Public acquisition memo with valuation bands |

## Authenticated product

| Route | What it does |
|-------|--------------|
| `/dashboard` | Leak Index arc gauge, 12-point trend chart, the Revenue Leak Flow (Sankey, dollar-proportional ribbons), per-leak detail with affected-customer drill-down |
| `/report` | Branded print/PDF leak report: headline metrics, leak table with measured/projected basis, top affected accounts, methodology (Pro for live workspaces) |
| `/settings` | Stripe Connect OAuth, plan/billing (Payment Link), recovery sequence toggles |

## The data story (why it's defensible)

Every dollar in the product traces to a Stripe object:

1. **Failed renewals** — open invoices with ≥1 collection attempt (in Stripe retry)
2. **Past-due invoices** — unpaid past-due invoices with no attempts (disjoint from #1 by construction)
3. **Cards expiring (30d)** — subscription value whose default card expires within 30 days, labeled *projected*
4. **Canceled trials (30d)** — subscriptions that died during/at trial end
5. **Discount bleed** — real coupon dollars on live subscriptions (percent-off and amount-off, normalized to monthly)
6. **Involuntary churn (30d)** — subscriptions Stripe canceled for `payment_failed` / `payment_disputed`

Disjointness rules prevent double counting (an invoice is counted once; a trial lost to a failed payment counts once, as a trial). No category is estimated from a percentage of MRR. Detection lives in `packages/leak-engine` as pure functions with fixture tests; the web app only fetches and maps.

## Recovery loop

Daily Vercel cron (`/api/cron/recovery`, bearer-secret protected) re-syncs each connected account, emails affected customers for the three sequenced categories (failed renewal, past due, expiring card) via Resend, dedupes to one email per customer per category per 7 days, and records every send in `RecoveryAction` as an audit trail. Without a Resend key the pipeline runs in logged dry-run mode.

## Monetization

- **Free**: dashboard, live sync, leak flow, trend
- **Pro ($39/mo)**: report export for live workspaces + automated recovery sequences
- Checkout via Stripe Payment Link; unlock via signed webhook (`client_reference_id` / email match)

## Engineering posture

pnpm monorepo (Next.js 15 app, pure leak-engine package, Prisma/Postgres), 21 engine tests, CI (typecheck, tests, build against Postgres service), PolyForm Noncommercial license with commercial rights reserved.
