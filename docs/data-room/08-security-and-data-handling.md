# 08 — Security & Data Handling

Due-diligence answers for the questions a technical buyer asks first. Current as of 2026-06-11.

## Authentication

- NextAuth v5, JWT session strategy, Prisma adapter.
- GitHub OAuth in production. The demo credentials provider (any email + `demo`) is
  **disabled in production builds** unless `ALLOW_DEMO_LOGIN=true` is set explicitly —
  it exists for local evaluation only and is an intentional account-takeover vector if
  misused, which is why it is opt-in, never default.
- Protected routes enforced in middleware (`/dashboard`, `/settings`, `/report`, `/onboarding`).

## Stripe credentials

- Platform API calls use the platform secret + `stripeAccount` header; connected-account
  OAuth tokens are not used for day-to-day reads.
- OAuth access/refresh tokens are encrypted at rest with AES-256-GCM when
  `ENCRYPTION_KEY` (32-byte base64) is set. Format-versioned (`enc:v1:`), with legacy
  plaintext tolerated and re-encrypted on next write — enabling encryption is a safe
  rolling migration, no downtime.

## Webhooks

- Both webhook endpoints (`/api/webhooks/stripe`, `/api/billing/webhook`) verify Stripe
  signatures before parsing.
- Connect events are idempotent: every processed event id is recorded in `WebhookEvent`
  and duplicates are acknowledged without reprocessing.

## Scheduled jobs

- The recovery cron requires `Authorization: Bearer ${CRON_SECRET}` and returns 503 if
  the secret is unconfigured (fail-closed).
- Hard caps: ≤50 emails per run, ≤1 email per customer per category per 7 days, all
  sends recorded in `RecoveryAction`.

## Data minimization

- Stored per connected account: leak snapshots (aggregates + top-25 affected
  customer labels per category), sync timestamps, webhook event ids, recovery audit rows.
- Not stored: card numbers (never touch them), full customer lists, invoice line items,
  Stripe customer objects.
- Disconnecting Stripe cascades deletion of snapshots, configs, webhook events, and
  recovery actions (`onDelete: Cascade`).

## Application hardening

- Zod validation on user-supplied API bodies.
- Rate limiting on the public waitlist endpoint.
- Security headers configured in `next.config.ts`.
- No secrets in the repository; `.env` is gitignored and `.env.example` documents every
  variable including generation commands.

## Known gaps (honest list)

- Single-region, single-database; no read replicas (appropriate for ICP scale).
- Rate limiting is in-memory (resets per instance); fine on one region, revisit if scaled.
- No SOC 2 / pen test — pre-revenue stage; the architecture above is the foundation for it.
