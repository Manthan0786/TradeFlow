# TradeFlow Monorepo

Mobile-first MVP for electricians with enterprise-ready architecture.

## Apps

- `apps/mobile`: Expo React Native client
- `apps/api`: TypeScript API service
- `apps/worker`: Async worker for AI/PDF/integration tasks
- `apps/web`: Desktop-first marketing site for mission/vision/problem funnel

## Packages

- `packages/contracts`: OpenAPI and JSON schemas
- `packages/domain`: Shared domain models and validation
- `packages/infra`: Terraform modules and environment stacks

## Quick start

1. Run `npm install`
2. Start backend services: `npm run dev`
3. Start worker service: `npm run dev:worker`
4. Start mobile app: `npm run dev:mobile`
5. Start web app: `npm run dev:web`

## Runtime requirements

- PostgreSQL available via `DATABASE_URL` for `apps/api`
- Redis available via `REDIS_URL` for `apps/api` and `apps/worker`
- Optional voice transcription key for API:
  - `OPENAI_API_KEY`
- JWT auth + key rotation:
  - `JWT_SECRET_CURRENT`
  - `JWT_SECRET_PREVIOUS` (optional during rotation windows)
- Optional QuickBooks webhook signature secret:
  - `QBO_WEBHOOK_SECRET`
- QuickBooks OAuth staging config:
  - `QBO_CLIENT_ID`
  - `TOKEN_ENCRYPTION_KEY` (32+ chars for encrypted token storage)

## Implemented capture flow (current)

- Mobile supports:
  - job capture fields (`customerName`, `workerName`)
  - voice recording via `expo-av`
  - speech-to-text auto-fill through `/v1/transcriptions`
  - camera + gallery image capture via `expo-image-picker`
  - offline queue fallback for failed network operations
- API supports:
  - tenant-scoped job/media/draft/document/sync endpoints
  - JWT auth with RBAC and rotating key verification
  - QuickBooks OAuth start/callback/status token lifecycle endpoints
  - malware scan queue endpoint for uploaded media
  - queue task creation and BullMQ producer
  - QuickBooks webhook signature verification endpoint
- Worker supports:
  - BullMQ consumer for `AI_DRAFT`, `PDF`, `QBO_SYNC`, `MALWARE_SCAN`
  - dead-letter queue forwarding for failed jobs
  - draft schema validation and task status updates
