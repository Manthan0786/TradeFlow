import Ajv2020 from "ajv/dist/2020";
import { PrismaClient } from "@prisma/client";
import { Queue, Worker } from "bullmq";
import IORedis from "ioredis";
import draftSchema from "../../../packages/contracts/src/ai-draft.schema.json";

const prisma = new PrismaClient();
const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";
const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
const deadLetterQueue = new Queue("tradeflow-dead-letter", { connection });

const ajv = new Ajv2020();
const validateDraft = ajv.compile(draftSchema);

type WorkerPayload = {
  queueTaskId: string;
  draftId?: string;
  documentId?: string;
  syncId?: string;
  jobId?: string;
  mediaId?: string;
};

async function markTaskProcessed(taskId: string): Promise<void> {
  await prisma.queueTask.update({
    where: { id: taskId },
    data: {
      status: "PROCESSED",
      processedAt: new Date()
    }
  });
}

const worker = new Worker(
  "tradeflow-jobs",
  async (job) => {
    const payload = job.data as WorkerPayload;

    if (job.name === "AI_DRAFT") {
      const fakeDraft = {
        job_summary: "Electrical job completed with verified outputs.",
        customer_summary: "Your requested electrical work was completed safely.",
        internal_notes: "Follow-up recommended in six months.",
        parts_mentioned: ["wire", "breaker"],
        labor_type: "Service call",
        estimate_confidence: 0.9,
        follow_up_questions: ["Need compliance cert copy?"],
        invoice_line_items: [{ description: "Electrical service", quantity: 1, unit_price: 220 }],
        photo_captions: [{ photo_id: "ph-1", caption: "Post-work result" }],
        compliance_flags: ["Draft only, requires human approval"],
        recommended_next_actions: ["Send customer summary"]
      };
      if (!validateDraft(fakeDraft)) {
        throw new Error("Invalid AI draft schema");
      }
      if (payload.draftId) {
        await prisma.aIDraft.update({
          where: { id: payload.draftId },
          data: {
            status: "READY",
            confidence: fakeDraft.estimate_confidence,
            payload: fakeDraft
          }
        });
      }
      if (payload.jobId) {
        await prisma.job.update({
          where: { id: payload.jobId },
          data: { status: "DRAFT_READY" }
        });
      }
    } else if (job.name === "PDF") {
      if (payload.documentId) {
        await prisma.document.update({
          where: { id: payload.documentId },
          data: { status: "READY" }
        });
      }
    } else if (job.name === "QBO_SYNC") {
      if (payload.syncId) {
        await prisma.integrationSync.update({
          where: { id: payload.syncId },
          data: { status: "SYNCED" }
        });
      }
      if (payload.jobId) {
        await prisma.job.update({
          where: { id: payload.jobId },
          data: { status: "EXPORTED" }
        });
      }
    } else if (job.name === "MALWARE_SCAN") {
      // Staging scan hook: mark task processed if payload is structurally valid.
      if (!payload.mediaId) {
        throw new Error("malware_scan_missing_media_id");
      }
    }

    await markTaskProcessed(payload.queueTaskId);
  },
  { connection, concurrency: 5 }
);

worker.on("completed", (job) => {
  console.log("Processed queue job", { id: job.id, name: job.name });
});

worker.on("failed", (job, error) => {
  const queueTaskId = (job?.data as { queueTaskId?: string } | undefined)?.queueTaskId;
  if (queueTaskId) {
    void prisma.queueTask.update({
      where: { id: queueTaskId },
      data: {
        status: "FAILED",
        processedAt: new Date()
      }
    });
  }
  if (job) {
    void deadLetterQueue.add(
      "FAILED_TASK",
      {
        originalQueue: "tradeflow-jobs",
        originalName: job.name,
        originalPayload: job.data,
        failedAt: new Date().toISOString(),
        error: error.message
      },
      { removeOnComplete: true }
    );
  }
  console.error("Queue job failed", { id: job?.id, name: job?.name, error: error.message });
});

console.log("TradeFlow worker started");
