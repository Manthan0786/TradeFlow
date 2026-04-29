# ADR-0001: TradeFlow MVP Architecture Baseline

## Status

Accepted

## Context

TradeFlow must ship a mobile-first electrician MVP while preserving enterprise-readiness from the start.

## Decision

- Use a TypeScript monorepo with `apps/mobile`, `apps/api`, `apps/worker`.
- Use PostgreSQL + Prisma for transactional records and Redis-backed queues for async jobs.
- Treat AI generation and PDF generation as asynchronous workloads with strict schema validation.
- Enforce tenant scoping (`company_id`) and audit trails for all critical lifecycle operations.

## Consequences

- Faster iteration than polyrepo.
- Clear boundaries for scaling workers independently from API.
- Requires disciplined contract/version management between mobile and backend.
