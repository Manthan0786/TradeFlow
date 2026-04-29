# MVP Milestone Implementation Tasks

## 1) Foundation

- [x] Monorepo bootstrapped with `apps/*` and `packages/*`.
- [x] API service includes tenant headers and baseline endpoints.
- [x] Prisma schema defines tenancy-aware core entities (`Job`, `Media`, `AIDraft`, `Document`, `IntegrationSync`, `QueueTask`, `AuditLog`).
- [x] Terraform baseline provides Postgres + object storage primitives.
- [~] CI workflow is present at basic level; enterprise quality gates still pending.

## 2) Capture + AI

- [x] Mobile app shell includes primary field actions.
- [x] API endpoints added for job creation and signed upload URLs.
- [x] Worker validates AI output against strict JSON schema.
- [x] AI draft generation runs as async queue-compatible process.
- [x] Voice recording capture added in mobile.
- [x] Speech-to-text endpoint (`/v1/transcriptions`) added and wired to mobile auto-fill.
- [x] Image capture added in mobile (camera + gallery) with preview/removal and upload attempts.

## 3) Output + Integrations

- [x] API endpoint queues PDF generation per job.
- [x] API endpoint supports QuickBooks sync request with idempotency key behavior.
- [x] Audit log endpoint captures workflow trail for trust/debug.
- [x] Worker updates document/sync statuses from queue jobs.
- [~] QuickBooks OAuth/token lifecycle not yet implemented (sync endpoint is scaffolded for queue-based processing).

## 4) Enterprise Hardening

- [x] Security and reliability checklist documented for release gate.
- [x] ADRs define architecture and compliance posture for team alignment.
- [ ] Auth/RBAC hardening and token key rotation.
- [ ] Malware scanning for uploads.
- [ ] SLO dashboards, DLQ policies, and retry/circuit-breaker production setup.
- [ ] Comprehensive integration/e2e/load/security test suites.
