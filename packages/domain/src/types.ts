export type TenantScoped = {
  companyId: string;
};

export type JobStatus = "OPEN" | "DRAFT_READY" | "APPROVED" | "EXPORTED";

export type MediaKind = "PHOTO_BEFORE" | "PHOTO_AFTER" | "VOICE_NOTE";

export type QueueTaskType = "AI_DRAFT" | "PDF" | "QBO_SYNC" | "MALWARE_SCAN";

export interface Job extends TenantScoped {
  id: string;
  customerName: string;
  workerName: string;
  tradeType: "ELECTRICAL";
  status: JobStatus;
  createdAt: Date;
}

export interface Media extends TenantScoped {
  id: string;
  jobId: string;
  kind: MediaKind;
  key: string;
  createdAt: Date;
}

export interface AIDraft extends TenantScoped {
  id: string;
  jobId: string;
  payload: Record<string, unknown>;
  confidence: number;
  status: "QUEUED" | "READY" | "APPROVED";
  createdAt: Date;
}

export interface DocumentArtifact extends TenantScoped {
  id: string;
  jobId: string;
  type: "PDF";
  status: "QUEUED" | "READY";
  key: string;
  createdAt: Date;
}

export interface IntegrationSync extends TenantScoped {
  id: string;
  provider: "QUICKBOOKS";
  entityType: "INVOICE_DRAFT";
  status: "QUEUED" | "SYNCED";
  idempotencyKey: string | null;
  createdAt: Date;
}

export interface AuditEvent extends TenantScoped {
  id: string;
  actorUserId: string;
  action: string;
  entityType: string;
  entityId?: string;
  createdAt: Date;
  payload: Record<string, unknown>;
}

export interface QueueTask extends TenantScoped {
  id: string;
  type: QueueTaskType;
  payload: Record<string, unknown>;
  status: "QUEUED" | "PROCESSED" | "FAILED";
  createdAt: Date;
  processedAt?: Date;
}
