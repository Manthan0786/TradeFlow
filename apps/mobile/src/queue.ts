import AsyncStorage from "@react-native-async-storage/async-storage";

const CAPTURE_QUEUE_KEY = "tradeflow.capture.queue.v1";

export type CaptureDraftInput = {
  customerName: string;
  workerName: string;
  voiceSummary: string;
  voiceNoteUri?: string;
  voiceNoteDurationMs?: number;
  photoUris?: string[];
};

export type QueuedCaptureDraft = CaptureDraftInput & {
  id: string;
  createdAt: string;
};

export async function getQueuedCaptureDrafts(): Promise<QueuedCaptureDraft[]> {
  const raw = await AsyncStorage.getItem(CAPTURE_QUEUE_KEY);
  if (!raw) {
    return [];
  }
  try {
    return JSON.parse(raw) as QueuedCaptureDraft[];
  } catch {
    return [];
  }
}

export async function enqueueCaptureDraft(input: CaptureDraftInput): Promise<QueuedCaptureDraft> {
  const next: QueuedCaptureDraft = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    ...input
  };
  const current = await getQueuedCaptureDrafts();
  await AsyncStorage.setItem(CAPTURE_QUEUE_KEY, JSON.stringify([next, ...current]));
  return next;
}
