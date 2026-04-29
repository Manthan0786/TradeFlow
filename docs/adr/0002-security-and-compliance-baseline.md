# ADR-0002: Security and Compliance Baseline

## Status

Accepted

## Context

TradeFlow handles customer/job data and draft compliance-adjacent documents, so controls must be enterprise-ready in v1.

## Decision

- Encrypt all storage and transport paths (TLS + encrypted DB/object storage).
- Use short-lived signed URLs for media upload/download.
- Maintain immutable audit events for create/edit/approve/export/sync operations.
- Prohibit auto-send of customer-facing documents without user approval.
- Use idempotency keys on external sync endpoints.

## Consequences

- Stronger trust posture for pilots and larger accounts.
- Slightly higher implementation complexity in early milestones.
