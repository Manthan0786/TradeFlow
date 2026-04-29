# Enterprise Hardening Checklist

Legend:
- `[ ]` Not started
- `[~]` In progress / partial
- `[x]` Implemented baseline

## Security

- [ ] Enforce JWT auth with rotating signing keys.
- [ ] Enforce RBAC checks at endpoint and service layers.
- [~] Enforce per-tenant query scoping guards in repository layer (header-based tenant checks + tenant filters implemented; auth-backed guard still pending).
- [~] Store integration tokens encrypted with KMS envelope encryption (infra KMS key added; token vault flow pending).
- [ ] Add malware scanning step for uploaded media.

## Reliability

- [ ] Define SLOs for API latency, queue delay, and draft generation success.
- [~] Add dead-letter queues and retry policies for AI and QuickBooks jobs (BullMQ producer/consumer implemented; DLQ/retry policy hardening pending).
- [ ] Run DB backup restore drills each sprint.
- [ ] Add circuit breakers around external AI and QuickBooks providers.

## Testing

- [ ] Add tenant isolation integration test suite.
- [~] Add idempotency tests for integration sync endpoints (idempotency behavior implemented, tests pending).
- [ ] Add offline capture and replay E2E test on mobile.
- [ ] Add load tests for concurrent media uploads and worker throughput.

## Pilot Readiness

- [ ] Track median time-to-draft and time-to-invoice for electrician pilot users.
- [~] Add in-app confidence indicators and mandatory approval gate for send/export (approval gate endpoints and draft confidence fields present; UI/metrics still pending).
- [ ] Add observability dashboard for queue lag, failure rates, and token usage.
