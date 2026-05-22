# Technical Due Diligence

## Stack

- Next.js 15, TypeScript, Tailwind 4
- Prisma + SQLite (dev) / Postgres (prod recommended)
- NextAuth v5 (JWT + Prisma adapter)
- Stripe Connect OAuth + webhooks
- Rules-based `@leakmap/leak-engine`

## Tests

```bash
pnpm test
```

4+ unit tests on Leak Index and Stripe analysis builder.

## Security

- Webhook signature verification
- Auth middleware on `/dashboard`, `/settings`, `/report`
- Secrets via env only
- See `docs/architecture.md`

## Known gaps (honest)

- Access tokens stored in DB — encrypt at rest for production hardening
- Rate limiting on APIs — add before scale
- E2E Playwright — recommended post-acquisition

## Build

```bash
pnpm install && pnpm db:generate && pnpm build
```
