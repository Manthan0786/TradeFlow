# Enterprise Hardening Checklist

Legend:
- `[ ]` Not started
- `[~]` In progress / partial
- `[x]` Implemented baseline

## Security

- [x] Enforce JWT auth with rotating signing keys.
- [x] Enforce RBAC checks at endpoint and service layers.
- [x] Enforce per-tenant query scoping guards in repository layer.
- [x] Store integration tokens encrypted at rest for staging token lifecycle.
- [x] Add malware scanning step for uploaded media.

## Reliability

- [~] Define SLOs for API latency, queue delay, and draft generation success.
- [x] Add dead-letter queues and retry policies for AI and QuickBooks jobs.
- [ ] Run DB backup restore drills each sprint.
- [x] Add circuit breakers around external AI and QuickBooks providers.

## Testing

- [~] Add tenant isolation integration test suite.
- [~] Add idempotency tests for integration sync endpoints.
- [ ] Add offline capture and replay E2E test on mobile.
- [ ] Add load tests for concurrent media uploads and worker throughput.

## Pilot Readiness

- [ ] Track median time-to-draft and time-to-invoice for electrician pilot users.
- [~] Add in-app confidence indicators and mandatory approval gate for send/export (approval gate endpoints and draft confidence fields present; UI/metrics still pending).
- [~] Add observability dashboard for queue lag, failure rates, and token usage.
