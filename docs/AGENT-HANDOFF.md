# LeakMap — Agent Handoff (canonical)

**Last updated:** 2026-06-11  
**Obsidian mirror:** `Obsidian Vault/01 Projects/LeakMap - Agent Transfer.md` — keep in sync when changing direction, phase, or conventions.

## Read first

1. This file
2. `docs/architecture.md`
3. `docs/leak-index.md`
4. Obsidian `[[LeakMap - Decisions Log]]`

## Mission

Build a **sellable acquisition asset**: Revenue Leak Map + Leak Index for Stripe SaaS (&lt;$100K MRR). User will **not** operate long-term.

## Phase

| Phase | Status |
|-------|--------|
| 0 Foundation | **Done** |
| 1 Stripe + webhooks + auth + DB | **Done** (requires env keys for live Stripe) |
| 2 Recovery sequences + report export | **Done** — real daily cron + audit trail + Pro gating |
| 3 Data room + sale page | **Done** (docs 01–09, no numbering gaps) |
| 4 Deploy plumbing | Code ready. **Deploy intentionally held** until user calls the product complete |
| 5 Completeness pass (2026-06-11) | **Done** — see changelog below |

## Repo layout

```
leakmap/
  apps/web/              @leakmap/web — Next.js 15 (UI + API + Stripe fetch/map only)
  packages/leak-engine/  @leakmap/leak-engine — ALL detection, pure + tested (21 tests)
  packages/db/           @leakmap/db — Prisma schema (Postgres)
  docs/                  Handoff, architecture, leak-index spec, data-room
```

## Commands

```bat
cd C:\Users\anasa\Documents\PROJECTS\Cursor\leakmap
npx --yes pnpm@9.15.0 install
npx --yes pnpm@9.15.0 test
npx --yes pnpm@9.15.0 typecheck
npx --yes pnpm@9.15.0 dev
```

**Environment gotchas:** use `npx --yes` (plain `npx` hangs on its install prompt) and set
`CI=true` for non-interactive pnpm. The repo lives under `Documents\` — an empty OneDrive
twin folder may exist at `OneDrive\Documents\PROJECTS\...`; never work there (it once
swallowed the whole `packages/` tree; recovered via git).

## Hard rules

- Leak **detection** lives in `leak-engine` only — the web app fetches and maps, never detects.
- **No fabricated dollars.** Every amount traces to a Stripe object; forward-looking amounts carry `basis: "projected"` and are labeled in the UI.
- **No LLM** for classification in v1.
- Demo mode uses `getDemoLeakMapSnapshot()` / `getDemoLeakTrend()` — no Stripe required.
- Demo credentials login is gated by `isDemoLoginEnabled()` — never re-enable unconditionally in production.
- Never commit secrets.

## Rejected products

- ClauseLedger (contract AI) — sale risk
- RecoverFlow (dunning-only) — not unique enough for buyer conviction

## Session changelog

### 2026-06-11 (cleanup + ship to main)

- Completeness-pass batch committed as 5 logical commits and **pushed to `main`**
  (security → engine → UI → business → CI/docs). Working tree clean.
- **Dependency security**: vitest 3.2.6 (patched line, v4 major deliberately skipped);
  scoped pnpm override lifts postcss <8.5.10 (XSS advisory) to 8.5.15. Both Dependabot
  alerts addressed at the source; bot PRs close on rescan.
- Re-verified after the bumps: 21/21 engine tests, typecheck ×3, prod build, 5/5 e2e.
- Remaining before public launch: user-driven deploy per `docs/DEPLOY.md`
  (GitHub → Neon → Vercel → Stripe), live-key Stripe smoke test post-deploy.

### 2026-06-11 (audit + completeness pass)

- **Recovered** `packages/` source tree (was deleted on disk; restored from git).
- **Security**: demo login env-gated (`ALLOW_DEMO_LOGIN`); Stripe OAuth tokens AES-256-GCM
  encrypted at rest (`lib/crypto.ts`, `ENCRYPTION_KEY`).
- **Honest data layer**: detection rebuilt as pure tested functions in
  `leak-engine/src/stripe-extract.ts` (disjoint categories, real canceled-trial and
  involuntary-churn rules via `cancellation_details.reason`, real discount math,
  pagination, per-customer drill-down items, measured/projected basis).
  Removed all flat-percentage fabrications.
- **Leak Index**: piecewise score curve matching the published spec (15.1% leak → 78
  critical, was 18 "healthy"); bands exported from engine.
- **Signature UI**: `LeakFlow` Sankey (dollar-proportional ribbons), arc gauge,
  `LeakTrend` chart fed by stored snapshots, drill-down detail panel, branded report.
- **Monetization**: Pro gates report export + recovery sequences ($39/mo is no longer a
  button that buys nothing); daily recovery cron (`/api/cron/recovery`, CRON_SECRET,
  RecoveryAction audit table, 7-day dedupe).
- **CI**: fixed pnpm/action-setup conflict (red ✗ on main), strict frozen lockfile,
  regenerated stale lockfile, added Playwright e2e for public pages.
- **Docs**: data-room 04 + 08 written, sale page status unstaled, README rewritten,
  ROI calculator made range-based, comparison table updated to reality.

### 2026-05-24 (deploy path)

- Postgres schema (Neon production); `apps/web/vercel.json` monorepo build.
- Stripe Payment Link checkout + webhook unlock via `client_reference_id` / email.
- `docs/DEPLOY.md` — GitHub → Neon → Vercel → Stripe checklist.

### 2026-05-23 (v1 + offline refinements)

- Full v1 shipped: auth, Prisma, Stripe/billing APIs, dashboard, data room, git on `main`.
- Offline polish: FAQ, comparison table, toasts, footer, recovery toggles, health API, rate limit, seed, security headers.
- Obsidian: `01 Projects/LeakMap/` dedicated cluster — see `_INDEX - Master Hub.md`.
