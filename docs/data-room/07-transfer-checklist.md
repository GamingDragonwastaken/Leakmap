# Transfer Checklist

## Accounts to hand over

- [ ] GitHub repository
- [ ] Vercel project
- [ ] Domain + DNS
- [ ] Stripe Connect platform app
- [ ] Stripe webhook endpoints (Connect + billing)
- [ ] Database (Neon/Postgres export)
- [ ] Resend domain (if used)
- [ ] Auth secret rotation (`AUTH_SECRET`)

## Env vars

Copy `.env.example` → production secrets vault. Required minimum:

- `AUTH_SECRET`
- `DATABASE_URL`
- `NEXT_PUBLIC_APP_URL`
- `STRIPE_SECRET_KEY`
- `STRIPE_CONNECT_CLIENT_ID`
- `STRIPE_WEBHOOK_SECRET`

## Post-transfer

1. Rotate all secrets
2. Run `pnpm db:push` on production DB
3. Register Stripe webhook URLs
4. Smoke test: login → connect → sync → report

## Docs for continuity

- `docs/AGENT-HANDOFF.md`
- Obsidian `LeakMap - Agent Transfer`
