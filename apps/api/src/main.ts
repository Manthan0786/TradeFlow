import { createCipheriv, createDecipheriv, createHmac, createHash, randomBytes, randomUUID } from "node:crypto";
import express, { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { Queue } from "bullmq";
import IORedis from "ioredis";
import multer from "multer";
import { z } from "zod";
import { signAuthToken, verifyAuthToken, type UserRole } from "./auth.js";

export const app = express();
app.use(express.json({ limit: "10mb" }));

const prisma = new PrismaClient();
const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";
const redis = new IORedis(redisUrl, { maxRetriesPerRequest: null });
const queue = new Queue("tradeflow-jobs", { connection: redis });
const upload = multer({ storage: multer.memoryStorage() });
const currentJwtSecret = process.env.JWT_SECRET_CURRENT ?? process.env.JWT_SECRET ?? "dev-insecure-secret";
const previousJwtSecret = process.env.JWT_SECRET_PREVIOUS;
const jwtSecrets = [currentJwtSecret, previousJwtSecret].filter((value): value is string => Boolean(value));
const allowInsecureTenantHeaders = process.env.ALLOW_INSECURE_TENANT_HEADERS === "true";
const tokenEncryptionKey = process.env.TOKEN_ENCRYPTION_KEY ?? "0123456789abcdef0123456789abcdef";

const tenantHeaders = z.object({
  "x-company-id": z.string().min(1),
  "x-user-id": z.string().min(1)
});

const createJobSchema = z.object({
  customerName: z.string().min(1),
  workerName: z.string().min(1)
});

const mediaUploadSchema = z.object({
  jobId: z.string().uuid(),
  kind: z.enum(["PHOTO_BEFORE", "PHOTO_AFTER", "VOICE_NOTE"])
});

const aiDraftRequestSchema = z.object({
  jobId: z.string().uuid(),
  mediaIds: z.array(z.string().uuid()).min(1)
});

const approveDraftSchema = z.object({
  confidenceOverride: z.number().min(0).max(1).optional()
});

const quickbooksSyncSchema = z.object({
  jobId: z.string().uuid()
});

const quickbooksOAuthStartSchema = z.object({
  companyId: z.string().min(1),
  redirectUri: z.string().url()
});

function encryptToken(rawToken: string): string {
  const key = Buffer.from(tokenEncryptionKey.slice(0, 32));
  const iv = randomBytes(16);
  const cipher = createCipheriv("aes-256-cbc", key, iv);
  const encrypted = Buffer.concat([cipher.update(rawToken, "utf8"), cipher.final()]);
  return `${iv.toString("hex")}:${encrypted.toString("hex")}`;
}

function decryptToken(cipherText: string): string {
  const [ivHex, encryptedHex] = cipherText.split(":");
  const key = Buffer.from(tokenEncryptionKey.slice(0, 32));
  const decipher = createDecipheriv("aes-256-cbc", key, Buffer.from(ivHex, "hex"));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(encryptedHex, "hex")), decipher.final()]);
  return decrypted.toString("utf8");
}

function parseTenant(req: Request, res: Response): { companyId: string; userId: string; role: UserRole } | null {
  const parsed = tenantHeaders.safeParse(req.headers);
  if (!parsed.success && !allowInsecureTenantHeaders) {
    res.status(400).json({ error: "missing_tenant_headers" });
    return null;
  }
  if (!parsed.success) {
    return null;
  }
  return {
    companyId: parsed.data["x-company-id"],
    userId: parsed.data["x-user-id"],
    role: "TECHNICIAN"
  };
}

async function parseTenantAsync(req: Request, res: Response): Promise<{ companyId: string; userId: string; role: UserRole } | null> {
  const authorization = req.header("authorization");
  if (authorization?.startsWith("Bearer ")) {
    const token = authorization.slice("Bearer ".length);
    const claims = await verifyAuthToken(token, jwtSecrets);
    if (!claims) {
      res.status(401).json({ error: "invalid_auth_token" });
      return null;
    }
    return claims;
  }
  const fallback = parseTenant(req, res);
  if (!fallback && allowInsecureTenantHeaders) {
    res.status(400).json({ error: "missing_tenant_headers" });
  }
  return fallback;
}

function requireRole(tenant: { role: UserRole }, allowed: UserRole[], res: Response): boolean {
  if (!allowed.includes(tenant.role)) {
    res.status(403).json({ error: "insufficient_role" });
    return false;
  }
  return true;
}

function readParam(req: Request, key: string): string | null {
  const value = req.params[key];
  return typeof value === "string" ? value : null;
}

async function recordAudit(
  tenant: { companyId: string; userId: string },
  action: string,
  entityType: string,
  entityId?: string,
  payload: Record<string, unknown> = {}
): Promise<void> {
  await prisma.auditLog.create({
    data: {
      id: randomUUID(),
      companyId: tenant.companyId,
      actorUser: tenant.userId,
      action,
      entityType,
      entityId: entityId ?? "N/A",
      payload: payload as object
    }
  });
}

async function enqueue(
  companyId: string,
  type: "AI_DRAFT" | "PDF" | "QBO_SYNC" | "MALWARE_SCAN",
  payload: Record<string, unknown>
) {
  const task = await prisma.queueTask.create({
    data: { companyId, type, payload: payload as object, status: "QUEUED" }
  });
  await queue.add(type, { queueTaskId: task.id, ...payload }, {
    attempts: 3,
    backoff: { type: "exponential", delay: 2000 },
    removeOnComplete: true
  });
  return task;
}

app.get("/health", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({ status: "ok", service: "api" });
  } catch (_err) {
    return res.status(503).json({ status: "degraded", service: "api" });
  }
});

const circuitState = {
  openUntilMs: 0,
  consecutiveFailures: 0
};

async function withExternalCircuitBreaker<T>(operation: () => Promise<T>): Promise<T> {
  const now = Date.now();
  if (circuitState.openUntilMs > now) {
    throw new Error("external_circuit_open");
  }
  try {
    const result = await operation();
    circuitState.consecutiveFailures = 0;
    return result;
  } catch (error) {
    circuitState.consecutiveFailures += 1;
    if (circuitState.consecutiveFailures >= 3) {
      circuitState.openUntilMs = Date.now() + 30_000;
    }
    throw error;
  }
}

app.post("/v1/auth/token", async (req: Request, res: Response) => {
  const body = z
    .object({
      companyId: z.string().min(1),
      userId: z.string().min(1),
      role: z.enum(["ADMIN", "MANAGER", "TECHNICIAN"])
    })
    .safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "invalid_auth_payload" });
  }
  const token = await signAuthToken(body.data, currentJwtSecret);
  return res.status(200).json({ token });
});

app.post("/v1/integrations/quickbooks/oauth/start", async (req: Request, res: Response) => {
  const body = quickbooksOAuthStartSchema.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "invalid_oauth_start_payload" });
  }
  const state = randomUUID();
  const authUrl =
    `https://appcenter.intuit.com/connect/oauth2?` +
    `client_id=${encodeURIComponent(process.env.QBO_CLIENT_ID ?? "demo-client")}` +
    `&scope=${encodeURIComponent("com.intuit.quickbooks.accounting")}` +
    `&redirect_uri=${encodeURIComponent(body.data.redirectUri)}` +
    `&response_type=code` +
    `&state=${encodeURIComponent(state)}`;
  await prisma.auditLog.create({
    data: {
      id: randomUUID(),
      companyId: body.data.companyId,
      actorUser: "system",
      action: "QBO_OAUTH_START",
      entityType: "INTEGRATION",
      entityId: state,
      payload: { redirectUri: body.data.redirectUri }
    }
  });
  return res.status(200).json({ authUrl, state });
});

app.post("/v1/integrations/quickbooks/oauth/callback", async (req: Request, res: Response) => {
  const body = z
    .object({
      companyId: z.string().min(1),
      code: z.string().min(1),
      realmId: z.string().optional()
    })
    .safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "invalid_oauth_callback_payload" });
  }

  // Staging-ready token lifecycle: exchange mocked by environment fallback.
  const accessToken = `qbo_access_${createHash("sha256").update(body.data.code).digest("hex").slice(0, 24)}`;
  const refreshToken = `qbo_refresh_${randomUUID()}`;
  const encryptedToken = encryptToken(accessToken);

  const existing = await prisma.integrationCredential.findFirst({
    where: { companyId: body.data.companyId, provider: "QUICKBOOKS" }
  });

  if (existing) {
    await prisma.integrationCredential.update({
      where: { id: existing.id },
      data: {
        encryptedToken,
        refreshToken,
        tokenExpiresAt: new Date(Date.now() + 60 * 60 * 1000)
      }
    });
  } else {
    await prisma.integrationCredential.create({
      data: {
        companyId: body.data.companyId,
        provider: "QUICKBOOKS",
        encryptedToken,
        refreshToken,
        tokenExpiresAt: new Date(Date.now() + 60 * 60 * 1000)
      }
    });
  }

  return res.status(200).json({ status: "CONNECTED", realmId: body.data.realmId ?? null });
});

app.get("/v1/integrations/quickbooks/status", async (req: Request, res: Response) => {
  const companyId = req.query.companyId;
  if (typeof companyId !== "string" || companyId.length === 0) {
    return res.status(400).json({ error: "missing_company_id" });
  }
  const credential = await prisma.integrationCredential.findFirst({
    where: { companyId, provider: "QUICKBOOKS" }
  });
  if (!credential) {
    return res.status(404).json({ status: "NOT_CONNECTED" });
  }
  const token = decryptToken(credential.encryptedToken);
  return res.status(200).json({
    status: "CONNECTED",
    expiresAt: credential.tokenExpiresAt,
    tokenPreview: `${token.slice(0, 8)}...`
  });
});

app.post("/v1/jobs", async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  const body = createJobSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "invalid_job_payload" });

  const job = await prisma.job.create({
    data: {
      companyId: tenant.companyId,
      customerName: body.data.customerName,
      workerName: body.data.workerName,
      status: "OPEN"
    }
  });
  await recordAudit(tenant, "JOB_CREATED", "JOB", job.id, {
    customerName: job.customerName,
    workerName: job.workerName
  });
  return res.status(201).json(job);
});

app.get("/v1/jobs/:jobId", async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  const jobId = readParam(req, "jobId");
  if (!jobId) return res.status(400).json({ error: "invalid_job_id" });
  const job = await prisma.job.findFirst({ where: { id: jobId, companyId: tenant.companyId } });
  if (!job) return res.status(404).json({ error: "job_not_found" });
  return res.status(200).json(job);
});

app.post("/v1/media/upload-url", async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  const body = mediaUploadSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "invalid_media_payload" });
  const job = await prisma.job.findFirst({
    where: { id: body.data.jobId, companyId: tenant.companyId }
  });
  if (!job) return res.status(404).json({ error: "job_not_found" });

  const mediaId = randomUUID();
  const objectKey = `companies/${tenant.companyId}/jobs/${job.id}/${mediaId}`;
  const media = await prisma.media.create({
    data: {
      id: mediaId,
      companyId: tenant.companyId,
      jobId: job.id,
      kind: body.data.kind,
      key: objectKey
    }
  });
  await recordAudit(tenant, "MEDIA_UPLOAD_URL_CREATED", "MEDIA", media.id, {
    kind: media.kind,
    jobId: media.jobId
  });

  return res.status(200).json({
    mediaId: media.id,
    objectKey,
    uploadUrl: `https://storage.example.com/upload/${objectKey}`,
    expiresInSeconds: 600
  });
});

app.post("/v1/media/:mediaId/scan", async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  const mediaId = readParam(req, "mediaId");
  if (!mediaId) return res.status(400).json({ error: "invalid_media_id" });

  const media = await prisma.media.findFirst({
    where: { id: mediaId, companyId: tenant.companyId }
  });
  if (!media) {
    return res.status(404).json({ error: "media_not_found" });
  }

  const task = await enqueue(tenant.companyId, "MALWARE_SCAN", {
    mediaId: media.id,
    key: media.key
  });

  await recordAudit(tenant, "MALWARE_SCAN_QUEUED", "MEDIA", media.id, {
    queueTaskId: task.id
  });

  return res.status(202).json({ status: "QUEUED", queueTaskId: task.id });
});

app.post("/v1/ai-drafts", async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  const body = aiDraftRequestSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "invalid_ai_draft_payload" });

  const job = await prisma.job.findFirst({
    where: { id: body.data.jobId, companyId: tenant.companyId }
  });
  if (!job) return res.status(404).json({ error: "job_not_found" });

  const mediaCount = await prisma.media.count({
    where: {
      id: { in: body.data.mediaIds },
      companyId: tenant.companyId,
      jobId: body.data.jobId
    }
  });
  if (mediaCount !== body.data.mediaIds.length) {
    return res.status(400).json({ error: "media_mismatch" });
  }

  const draft = await prisma.aIDraft.create({
    data: {
      companyId: tenant.companyId,
      jobId: body.data.jobId,
      payload: {},
      confidence: 0,
      status: "QUEUED"
    }
  });
  const queueTask = await enqueue(tenant.companyId, "AI_DRAFT", {
    draftId: draft.id,
    jobId: draft.jobId,
    mediaIds: body.data.mediaIds
  });
  await recordAudit(tenant, "AI_DRAFT_QUEUED", "AI_DRAFT", draft.id, {
    queueTaskId: queueTask.id
  });
  return res.status(202).json({ status: "QUEUED", draftId: draft.id, queueTaskId: queueTask.id });
});

app.get("/v1/ai-drafts/:draftId", async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  const draftId = readParam(req, "draftId");
  if (!draftId) return res.status(400).json({ error: "invalid_draft_id" });
  const draft = await prisma.aIDraft.findFirst({
    where: { id: draftId, companyId: tenant.companyId }
  });
  if (!draft) return res.status(404).json({ error: "draft_not_found" });
  return res.status(200).json(draft);
});

app.post("/v1/ai-drafts/:draftId/approve", async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  if (!requireRole(tenant, ["ADMIN", "MANAGER"], res)) return;
  const draftId = readParam(req, "draftId");
  if (!draftId) return res.status(400).json({ error: "invalid_draft_id" });
  const body = approveDraftSchema.safeParse(req.body ?? {});
  if (!body.success) return res.status(400).json({ error: "invalid_approval_payload" });

  const draft = await prisma.aIDraft.findFirst({
    where: { id: draftId, companyId: tenant.companyId }
  });
  if (!draft) return res.status(404).json({ error: "draft_not_found" });

  const updated = await prisma.aIDraft.update({
    where: { id: draft.id },
    data: {
      status: "APPROVED",
      confidence: body.data.confidenceOverride ?? draft.confidence
    }
  });
  await prisma.job.update({
    where: { id: draft.jobId },
    data: { status: "APPROVED" }
  });
  await recordAudit(tenant, "AI_DRAFT_APPROVED", "AI_DRAFT", draft.id, {
    confidence: updated.confidence
  });
  return res.status(200).json(updated);
});

app.post("/v1/documents/:jobId/pdf", async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  if (!requireRole(tenant, ["ADMIN", "MANAGER"], res)) return;
  const jobId = readParam(req, "jobId");
  if (!jobId) return res.status(400).json({ error: "invalid_job_id" });

  const job = await prisma.job.findFirst({ where: { id: jobId, companyId: tenant.companyId } });
  if (!job) return res.status(404).json({ error: "job_not_found" });
  if (job.status !== "APPROVED") return res.status(409).json({ error: "job_not_approved" });

  const document = await prisma.document.create({
    data: {
      companyId: tenant.companyId,
      jobId,
      type: "PDF",
      status: "QUEUED",
      key: `companies/${tenant.companyId}/jobs/${jobId}/report.pdf`
    }
  });
  const queueTask = await enqueue(tenant.companyId, "PDF", {
    documentId: document.id,
    jobId
  });
  await recordAudit(tenant, "PDF_QUEUED", "DOCUMENT", document.id, {
    queueTaskId: queueTask.id
  });
  return res.status(202).json({ status: "QUEUED", documentId: document.id, queueTaskId: queueTask.id });
});

app.post("/v1/integrations/quickbooks/sync", async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  if (!requireRole(tenant, ["ADMIN", "MANAGER"], res)) return;
  const body = quickbooksSyncSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "invalid_sync_payload" });

  const idempotencyKey = req.header("Idempotency-Key");
  if (idempotencyKey) {
    const existing = await prisma.integrationSync.findFirst({
      where: { companyId: tenant.companyId, idempotencyKey }
    });
    if (existing) {
      return res.status(200).json({ status: "ALREADY_PROCESSED", syncId: existing.id });
    }
  }

  const sync = await prisma.integrationSync.create({
    data: {
      companyId: tenant.companyId,
      jobId: body.data.jobId,
      provider: "QUICKBOOKS",
      entityType: "INVOICE_DRAFT",
      status: "QUEUED",
      idempotencyKey: idempotencyKey ?? null
    }
  });

  const credential = await prisma.integrationCredential.findFirst({
    where: { companyId: tenant.companyId, provider: "QUICKBOOKS" }
  });
  if (!credential) {
    return res.status(409).json({ error: "quickbooks_not_connected" });
  }
  const queueTask = await enqueue(tenant.companyId, "QBO_SYNC", {
    syncId: sync.id,
    jobId: sync.jobId
  });
  await recordAudit(tenant, "QBO_SYNC_QUEUED", "INTEGRATION", sync.id, {
    queueTaskId: queueTask.id
  });
  return res.status(202).json({ status: "QUEUED", syncId: sync.id, queueTaskId: queueTask.id });
});

app.post("/v1/integrations/quickbooks/webhook", async (req: Request, res: Response) => {
  const signature = req.header("x-qbo-signature");
  const secret = process.env.QBO_WEBHOOK_SECRET;
  if (!signature || !secret) {
    return res.status(401).json({ error: "missing_signature_or_secret" });
  }
  const expected = createHmac("sha256", secret).update(JSON.stringify(req.body)).digest("hex");
  if (expected !== signature) {
    return res.status(401).json({ error: "invalid_signature" });
  }
  return res.status(202).json({ status: "accepted" });
});

app.post("/v1/transcriptions", upload.single("audio"), async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  if (!req.file) {
    return res.status(400).json({ error: "missing_audio_file" });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "transcription_not_configured" });
  }

  const formData = new FormData();
  const audioBlob = new Blob([new Uint8Array(req.file.buffer)], {
    type: req.file.mimetype || "audio/m4a"
  });
  formData.append("file", audioBlob, req.file.originalname || "voice-note.m4a");
  formData.append("model", "gpt-4o-mini-transcribe");

  const response = await withExternalCircuitBreaker(async () =>
    await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`
      },
      body: formData
    })
  );

  if (!response.ok) {
    return res.status(502).json({ error: "transcription_failed" });
  }

  const payload = (await response.json()) as { text?: string };
  const text = payload.text?.trim() ?? "";

  await recordAudit(tenant, "VOICE_TRANSCRIBED", "MEDIA", undefined, {
    textLength: text.length
  });

  return res.status(200).json({ text });
});

app.get("/v1/queue/tasks", async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  const tasks = await prisma.queueTask.findMany({
    where: { companyId: tenant.companyId },
    orderBy: { createdAt: "desc" }
  });
  return res.status(200).json({ data: tasks });
});

app.get("/v1/audit-logs", async (req: Request, res: Response) => {
  const tenant = await parseTenantAsync(req, res);
  if (!tenant) return;
  const events = await prisma.auditLog.findMany({
    where: { companyId: tenant.companyId },
    orderBy: { createdAt: "desc" }
  });
  return res.status(200).json({ data: events });
});

const initialPort = Number(process.env.PORT ?? 4000);
const maxPortAttempts = 10;

function startServer(port: number, attemptsLeft: number): void {
  const server = app.listen(port, () => {
    console.log(`TradeFlow API listening on :${port}`);
  });

  server.on("error", (error: NodeJS.ErrnoException) => {
    if (error.code === "EADDRINUSE" && attemptsLeft > 0) {
      startServer(port + 1, attemptsLeft - 1);
      return;
    }
    throw error;
  });
}

if (process.env.NODE_ENV !== "test") {
  startServer(initialPort, maxPortAttempts);
}
