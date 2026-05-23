# LeakMap

**The Revenue Leak Map for SaaS** — see where subscription dollars leak and what to fix.

Sellable, acquisition-ready micro-SaaS asset. Built for portfolio depth and clean handoff.

## Quick start

```bash
cp .env.example .env   # Neon DATABASE_URL + AUTH_SECRET (free tier)
npx pnpm@9.15.0 install
npx pnpm@9.15.0 db:push
npx pnpm@9.15.0 db:seed
npx pnpm@9.15.0 dev
```

**Deploy (Vercel + Neon + Stripe):** see **[docs/DEPLOY.md](./docs/DEPLOY.md)**.

Open [http://localhost:3000](http://localhost:3000).

| Route | Description |
|-------|-------------|
| `/demo` | Public interactive demo |
| `/login` | Demo sign-in (any email, password `demo`) |
| `/dashboard` | Leak map (demo data until Stripe connected) |
| `/settings` | Stripe Connect + billing |
| `/sale` | Acquisition memo |

## Monorepo

| Path | Description |
|------|-------------|
| `apps/web` | Next.js 15 app |
| `packages/leak-engine` | Leak Index + demo data + tests |
| `docs/` | [Agent handoff](./docs/AGENT-HANDOFF.md), [architecture](./docs/architecture.md), [data room](./docs/data-room/) |

## For other agents

Read **`docs/AGENT-HANDOFF.md`** first. Obsidian: `01 Projects/LeakMap - Agent Transfer.md`.

## License

Source-available under the [**PolyForm Noncommercial License 1.0.0**](./LICENSE).

You may **view, fork, modify, and use this software for personal, educational, or noncommercial purposes**. **Commercial use** — including running it as a paid service, embedding it in a commercial product, or any use intended for commercial advantage — **requires a separate commercial license**. Contact the maintainer to discuss terms.

Copyright © 2026 LeakMap. All commercial rights reserved by the author.
