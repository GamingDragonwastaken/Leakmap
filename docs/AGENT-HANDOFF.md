# LeakMap — Agent Handoff (canonical)

**Last updated:** 2026-05-24  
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
| 2 Recovery sequences + report export | **Done** (email dry-run without Resend) |
| 3 Data room + sale page | **Done** (core docs) |
| 4 Deploy plumbing | **In progress** — `docs/DEPLOY.md`, Vercel config, Payment Link billing, Postgres |

## Repo layout

```
leakmap/
  apps/web/              @leakmap/web — Next.js 15
  packages/leak-engine/  @leakmap/leak-engine — deterministic logic + tests
  docs/                  Handoff, architecture, data-room
```

## Commands

```bat
cd c:\Users\anasa\OneDrive\Documents\PROJECTS\Cursor\leakmap
npx pnpm@9.15.0 install
npx pnpm@9.15.0 test
npx pnpm@9.15.0 dev
```

Obsidian: `01 Projects/LeakMap - Agent Transfer.md` (mirror this file).

## Hard rules

- Leak **detection** lives in `leak-engine` only — not in React components.
- **No LLM** for classification in v1.
- Demo mode uses `getDemoLeakMapSnapshot()` — no Stripe required for preview.
- Never commit secrets.

## Rejected products

- ClauseLedger (contract AI) — sale risk
- RecoverFlow (dunning-only) — not unique enough for buyer conviction

## Open decisions

See `docs/data-room/` and Obsidian Decisions Log.

## Session changelog

### 2026-05-24 (deploy path)

- Postgres schema (Neon production); `apps/web/vercel.json` monorepo build.
- Stripe Payment Link checkout + webhook unlock via `client_reference_id` / email.
- `docs/DEPLOY.md` — GitHub → Neon → Vercel → Stripe checklist.

### 2026-05-23 (v1 + offline refinements)

- Full v1 shipped: auth, Prisma, Stripe/billing APIs, dashboard, data room, git on `main`.
- Offline polish: FAQ, comparison table, toasts, footer, recovery toggles, health API, rate limit, seed, security headers.
- Obsidian: `01 Projects/LeakMap/` dedicated cluster — see `_INDEX - Master Hub.md`.
