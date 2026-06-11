# LeakMap — Deploy & connect (free tier)

**Stack:** GitHub → Vercel (app) → Neon (Postgres) → Stripe (test, then live)

Your monthly cost stays **$0** until you choose paid upgrades. Customer payments use Stripe (per-transaction fees only when someone pays).

## Phase 1 — GitHub (5 min)

1. Create a repo on GitHub (public is fine for portfolio).
2. From the project root:

```powershell
cd c:\Users\anasa\OneDrive\Documents\PROJECTS\Cursor\leakmap
git remote add origin https://github.com/YOUR_USER/leakmap.git
git push -u origin main
```

## Phase 2 — Neon database (5 min)

1. Sign up at [neon.tech](https://neon.tech) (free).
2. Create project → copy **pooled** connection string (`DATABASE_URL`).
3. Copy **direct** connection string for migrations (`DIRECT_URL`) — Neon dashboard shows both.

One-time schema push (from your machine):

```powershell
cd c:\Users\anasa\OneDrive\Documents\PROJECTS\Cursor\leakmap
$env:DATABASE_URL="postgresql://..."   # pooled URL
$env:DIRECT_URL="postgresql://..."     # direct URL (same host, often port 5432 direct)
npx pnpm@9.15.0 db:push
npx pnpm@9.15.0 db:seed
```

## Phase 3 — Vercel (10 min)

1. Sign up at [vercel.com](https://vercel.com) (Hobby / free).
2. **Add New Project** → Import your GitHub repo.
3. **Root Directory:** `apps/web` (important for monorepo).
4. Framework: Next.js (auto-detected). `vercel.json` in `apps/web` sets install/build from repo root.
5. **Environment variables** (Production + Preview):

| Variable | Required | Notes |
|----------|----------|--------|
| `DATABASE_URL` | Yes | Neon pooled URL |
| `DIRECT_URL` | Yes | Neon direct URL (Prisma migrations) |
| `AUTH_SECRET` | Yes | `openssl rand -base64 32` or any 32+ char secret |
| `NEXT_PUBLIC_APP_URL` | Yes | `https://YOUR_PROJECT.vercel.app` |
| `ALLOW_DEMO_LOGIN` | Yes | Set `false` in production (demo login is an account-takeover vector if left on) |
| `ENCRYPTION_KEY` | Yes | 32-byte base64 (`openssl rand -base64 32`) — encrypts Stripe tokens at rest |
| `CRON_SECRET` | Yes | Random secret; Vercel sends it as the cron bearer token for `/api/cron/recovery` |
| `GITHUB_ID` / `GITHUB_SECRET` | No | Only if enabling GitHub OAuth login (provider auto-enables when both are set) |
| `STRIPE_SECRET_KEY` | For Connect/billing | `sk_test_...` first |
| `STRIPE_CONNECT_CLIENT_ID` | For Connect | Stripe Dashboard → Connect |
| `STRIPE_WEBHOOK_SECRET` | Connect webhooks | From Stripe CLI or Dashboard |
| `STRIPE_BILLING_WEBHOOK_SECRET` | Pro unlock | Billing webhook signing secret |
| `STRIPE_PAYMENT_LINK_URL` | **Recommended** | Payment Link URL (pay on stripe.com) |
| `STRIPE_PRICE_ID_PRO` | Optional | If not using Payment Link only |
| `RESEND_API_KEY` | No | Emails dry-run without it |

6. Deploy. Open your `*.vercel.app` URL.

## Phase 4 — Stripe billing (Payment Link — recommended)

Payment happens on **checkout.stripe.com**; your app unlocks Pro via webhook.

1. Stripe Dashboard → **Products** → create **LeakMap Pro** ($39/mo).
2. **Payment Links** → create link for that price.
3. Copy link URL → set `STRIPE_PAYMENT_LINK_URL` on Vercel.
4. **Developers → Webhooks** → Add endpoint:
   - URL: `https://YOUR_PROJECT.vercel.app/api/billing/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.deleted`
   - Copy signing secret → `STRIPE_BILLING_WEBHOOK_SECRET`
5. Redeploy or wait for env reload.

**Test:** Sign in → Settings → Upgrade → pay with test card `4242...` → return to app → plan shows Pro.

## Phase 5 — Stripe Connect (optional, for live leak map)

1. Enable Connect in Stripe Dashboard.
2. Set redirect URI: `https://YOUR_PROJECT.vercel.app/api/stripe/callback`
3. Add `STRIPE_CONNECT_CLIENT_ID` + platform webhook to `/api/webhooks/stripe`.

## Local development

Use the same Neon URLs in `packages/db/.env` and `apps/web/.env`, or a second Neon branch.

```env
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...
AUTH_SECRET=local-dev-secret-at-least-32-chars
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

```powershell
npx pnpm@9.15.0 install
npx pnpm@9.15.0 db:push
npx pnpm@9.15.0 db:seed
npx pnpm@9.15.0 dev
```

Demo login: any email, password `demo`.

## When you want real money

1. Complete Stripe account verification.
2. Swap `sk_test_` → `sk_live_`, live Payment Link, live webhook secrets.
3. No code change required if env vars are updated.

## Render fallback (commercial-safe free tier)

If you prefer not to host billing on Vercel Hobby long-term, deploy the same repo to [Render](https://render.com) with the same env vars. Payment Link + webhook pattern is identical.

## Checklist

- [ ] GitHub pushed
- [ ] Neon `db push` + seed
- [ ] Vercel deployed with env
- [ ] `NEXT_PUBLIC_APP_URL` matches Vercel URL
- [ ] Payment Link + billing webhook tested
- [ ] README updated with live demo URL
