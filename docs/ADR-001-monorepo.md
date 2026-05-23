# ADR-001: Monorepo with pnpm workspaces

## Status

Accepted

## Context

LeakMap needs portfolio-grade separation (engine vs UI) and a clean handoff story for acquirers.

## Decision

Use pnpm workspaces:

- `apps/web` — Next.js
- `packages/leak-engine` — pure TS, tested
- `packages/db` — Prisma

## Consequences

- Shared types via workspace imports
- Single CI pipeline
- Slightly higher setup cost for contributors
