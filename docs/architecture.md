# LeakMap Architecture

## Packages

| Package | Responsibility |
|---------|----------------|
| `@leakmap/leak-engine` | Leak detection rules, Leak Index math, demo snapshot, unit tests |
| `@leakmap/web` | UI, API routes, Stripe webhooks (planned), auth, billing |

## Data flow (target)

```
Stripe webhook → API (verify signature) → Queue → leak-engine → DB aggregates → SSE → Dashboard
```

## Leak Index

Documented in [leak-index.md](./leak-index.md). Implemented in `packages/leak-engine/src/leak-index.ts`.

## Security (planned)

- Stripe webhook signing secret
- Minimal Connect scopes
- Rate limits on public API routes

## CI (planned)

GitHub Actions: install → typecheck → test → build web
