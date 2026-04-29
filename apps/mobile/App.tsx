import React, { useMemo, useState } from "react";
import { Alert, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Audio } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import { enqueueCaptureDraft, getQueuedCaptureDrafts, type CaptureDraftInput } from "./src/queue";

type JobCreateResponse = {
  id: string;
  status: string;
};

type MediaUploadResponse = {
  mediaId: string;
  uploadUrl: string;
  objectKey: string;
};

const API_BASE_URL = "http://localhost:4001";
type AppScreen = "landing" | "createJob";

async function createJob(payload: CaptureDraftInput): Promise<JobCreateResponse> {
  const res = await fetch(`${API_BASE_URL}/v1/jobs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-company-id": "demo-company",
      "x-user-id": "demo-user"
    },
    body: JSON.stringify({
      customerName: payload.customerName,
      workerName: payload.workerName
    })
  });

  if (!res.ok) {
    throw new Error(`Failed to create job (${res.status})`);
  }
  return (await res.json()) as JobCreateResponse;
}

async function createVoiceUploadUrl(jobId: string): Promise<MediaUploadResponse> {
  return createMediaUploadUrl(jobId, "VOICE_NOTE");
}

async function createMediaUploadUrl(jobId: string, kind: "VOICE_NOTE" | "PHOTO_AFTER"): Promise<MediaUploadResponse> {
  const res = await fetch(`${API_BASE_URL}/v1/media/upload-url`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-company-id": "demo-company",
      "x-user-id": "demo-user"
    },
    body: JSON.stringify({
      jobId,
      kind
    })
  });
  if (!res.ok) {
    throw new Error(`Failed to create media upload URL (${res.status})`);
  }
  return (await res.json()) as MediaUploadResponse;
}

async function uploadVoiceNoteToStorage(uploadUrl: string, voiceUri: string): Promise<void> {
  const fileRes = await fetch(voiceUri);
  const blob = await fileRes.blob();
  const uploadRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "audio/m4a" },
    body: blob
  });
  if (!uploadRes.ok) {
    throw new Error(`Failed to upload voice note (${uploadRes.status})`);
  }
}

async function uploadImageToStorage(uploadUrl: string, imageUri: string): Promise<void> {
  const fileRes = await fetch(imageUri);
  const blob = await fileRes.blob();
  const uploadRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "image/jpeg" },
    body: blob
  });
  if (!uploadRes.ok) {
    throw new Error(`Failed to upload image (${uploadRes.status})`);
  }
}

async function transcribeVoiceNote(voiceUri: string): Promise<string> {
  const form = new FormData();
  form.append("audio", {
    uri: voiceUri,
    name: "voice-note.m4a",
    type: "audio/m4a"
  } as unknown as Blob);

  const res = await fetch(`${API_BASE_URL}/v1/transcriptions`, {
    method: "POST",
    headers: {
      "x-company-id": "demo-company",
      "x-user-id": "demo-user"
    },
    body: form
  });

  if (!res.ok) {
    throw new Error(`Transcription failed (${res.status})`);
  }

  const payload = (await res.json()) as { text?: string };
  return payload.text?.trim() ?? "";
}

export default function App(): React.JSX.Element {
  const [screen, setScreen] = useState<AppScreen>("landing");
  const [customerName, setCustomerName] = useState("");
  const [workerName, setWorkerName] = useState("");
  const [voiceSummary, setVoiceSummary] = useState("");
  const [voiceNoteUri, setVoiceNoteUri] = useState<string | null>(null);
  const [voiceNoteDurationMs, setVoiceNoteDurationMs] = useState<number | null>(null);
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [status, setStatus] = useState("Idle");
  const [queuedCount, setQueuedCount] = useState(0);

  const canSubmit = useMemo(() => customerName.trim().length > 0 && workerName.trim().length > 0, [customerName, workerName]);
  const completionStep = useMemo(() => {
    if (!customerName.trim() || !workerName.trim()) return 1;
    if (!voiceSummary.trim()) return 2;
    return 3;
  }, [customerName, workerName, voiceSummary]);

  const refreshQueueCount = async (): Promise<void> => {
    const queued = await getQueuedCaptureDrafts();
    setQueuedCount(queued.length);
  };

  const handleSaveOffline = async (): Promise<void> => {
    const draft: CaptureDraftInput = {
      customerName,
      workerName,
      voiceSummary,
      voiceNoteUri: voiceNoteUri ?? undefined,
      voiceNoteDurationMs: voiceNoteDurationMs ?? undefined,
      photoUris
    };
    await enqueueCaptureDraft(draft);
    await refreshQueueCount();
    setStatus("Capture saved offline");
  };

  const startRecording = async (): Promise<void> => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission needed", "Please allow microphone access to record job notes.");
        return;
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true
      });
      const nextRecording = new Audio.Recording();
      await nextRecording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await nextRecording.startAsync();
      setRecording(nextRecording);
      setIsRecording(true);
      setStatus("Recording voice note...");
    } catch (_error) {
      setStatus("Could not start recording");
    }
  };

  const stopRecording = async (): Promise<void> => {
    if (!recording) {
      return;
    }
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      const stat = await recording.getStatusAsync();
      if (uri) {
        setVoiceNoteUri(uri);
        setVoiceNoteDurationMs("durationMillis" in stat ? (stat.durationMillis ?? null) : null);
        setStatus("Transcribing voice note...");
        setIsTranscribing(true);
        try {
          const text = await transcribeVoiceNote(uri);
          if (text.length > 0) {
            setVoiceSummary(text);
            setStatus("Voice note transcribed");
          } else {
            setStatus("Recording captured, but transcript is empty");
          }
        } catch (_transcriptionError) {
          setStatus("Recording captured. Could not transcribe; you can type summary manually.");
        } finally {
          setIsTranscribing(false);
        }
      }
    } catch (_error) {
      setStatus("Could not stop recording");
    } finally {
      setRecording(null);
      setIsRecording(false);
    }
  };

  const handleCreateJob = async (): Promise<void> => {
    try {
      setStatus("Creating job...");
      const payload: CaptureDraftInput = {
        customerName,
        workerName,
        voiceSummary,
        voiceNoteUri: voiceNoteUri ?? undefined,
        voiceNoteDurationMs: voiceNoteDurationMs ?? undefined,
        photoUris
      };
      const created = await createJob(payload);

      if (voiceNoteUri) {
        try {
          setStatus("Uploading voice note...");
          const media = await createVoiceUploadUrl(created.id);
          await uploadVoiceNoteToStorage(media.uploadUrl, voiceNoteUri);
          setStatus(`Job created + voice note uploaded: ${created.id}`);
        } catch (_uploadError) {
          await enqueueCaptureDraft(payload);
          await refreshQueueCount();
          setStatus(`Job created, voice upload queued offline: ${created.id}`);
        }
      } else {
        setStatus(`Job created: ${created.id}`);
      }

      if (photoUris.length > 0) {
        setStatus(`Uploading ${photoUris.length} photo(s)...`);
        try {
          for (const uri of photoUris) {
            const media = await createMediaUploadUrl(created.id, "PHOTO_AFTER");
            await uploadImageToStorage(media.uploadUrl, uri);
          }
          setStatus(`Job created + media uploaded: ${created.id}`);
        } catch (_imageUploadError) {
          await enqueueCaptureDraft(payload);
          await refreshQueueCount();
          setStatus(`Job created, some photos queued offline: ${created.id}`);
        }
      }

      Alert.alert("Success", `Created job ${created.id}`);
    } catch (error) {
      await enqueueCaptureDraft({
        customerName,
        workerName,
        voiceSummary,
        voiceNoteUri: voiceNoteUri ?? undefined,
        voiceNoteDurationMs: voiceNoteDurationMs ?? undefined,
        photoUris
      });
      await refreshQueueCount();
      setStatus("API unavailable, saved offline for sync");
    }
  };

  React.useEffect(() => {
    void refreshQueueCount();
  }, []);

  const pickFromGallery = async (): Promise<void> => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Please allow photo library access.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.75
    });
    if (!result.canceled && result.assets.length > 0) {
      setPhotoUris((prev) => [...prev, ...result.assets.map((asset) => asset.uri)]);
      setStatus(`Added ${result.assets.length} photo(s) from gallery`);
    }
  };

  const captureFromCamera = async (): Promise<void> => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Please allow camera access.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 0.75
    });
    if (!result.canceled && result.assets.length > 0) {
      setPhotoUris((prev) => [...prev, result.assets[0].uri]);
      setStatus("Captured photo from camera");
    }
  };

  const removePhoto = (targetUri: string): void => {
    setPhotoUris((prev) => prev.filter((uri) => uri !== targetUri));
    setStatus("Removed selected photo");
  };

  if (screen === "landing") {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.landingHero}>
            <View style={styles.heroGraphicCircleA} />
            <View style={styles.heroGraphicCircleB} />
            <Text style={styles.eyebrow}>TradeFlow</Text>
            <Text style={styles.title}>Field work done. Paperwork done too.</Text>
            <Text style={styles.subtitle}>Voice plus photos to clean job docs in minutes.</Text>
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?auto=format&fit=crop&w=1200&q=80" }}
              style={styles.heroImage}
            />
          </View>

          <View style={styles.landingCard}>
            <Text style={styles.landingHeading}>Why it feels better</Text>
            <View style={styles.chipRow}>
              <Text style={styles.featureChip}>🎙️ Voice first</Text>
              <Text style={styles.featureChip}>📸 Photo aware</Text>
              <Text style={styles.featureChip}>🧾 Invoice ready</Text>
              <Text style={styles.featureChip}>📶 Offline safe</Text>
            </View>
          </View>

          <View style={styles.ctaCard}>
            <Text style={styles.landingHeading}>Built for electricians first</Text>
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1000&q=80" }}
              style={styles.supportImage}
            />
            <Text style={styles.meta}>Offline queue: {queuedCount} pending</Text>
          </View>

          <Pressable style={styles.primaryButton} onPress={() => setScreen("createJob")}>
            <Text style={styles.primaryButtonText}>Start New Job</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>TradeFlow</Text>
          <Text style={styles.title}>Create Job</Text>
          <Text style={styles.subtitle}>Capture details, save offline if needed, and generate the first job draft instantly.</Text>
        </View>

        <Pressable style={styles.backLink} onPress={() => setScreen("landing")}>
          <Text style={styles.backLinkText}>{"<- Back to landing"}</Text>
        </Pressable>

        <View style={styles.progressRow}>
          {["Job info", "Work summary", "Submit"].map((step, index) => {
            const isActive = completionStep >= index + 1;
            return (
              <View key={step} style={[styles.progressPill, isActive && styles.progressPillActive]}>
                <Text style={[styles.progressText, isActive && styles.progressTextActive]}>
                  {index + 1}. {step}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Job Capture</Text>
          <Text style={styles.cardSubtitle}>Fill quick context first. This keeps AI output precise and customer-ready.</Text>

          <Text style={styles.label}>Customer name</Text>
          <TextInput value={customerName} onChangeText={setCustomerName} placeholder="Acme Warehouse" style={styles.input} />

          <Text style={styles.label}>Technician name</Text>
          <TextInput value={workerName} onChangeText={setWorkerName} placeholder="John Electric" style={styles.input} />

          <Text style={styles.label}>Voice summary (temporary text input)</Text>
          <TextInput
            value={voiceSummary}
            onChangeText={setVoiceSummary}
            placeholder="Replaced 20A breaker, tested panel, no heat buildup observed."
            style={[styles.input, styles.multiline]}
            multiline
          />
          <View style={styles.voiceCaptureCard}>
            <Text style={styles.voiceCaptureTitle}>Voice Note Recording</Text>
            <Text style={styles.voiceCaptureMeta}>
              {isRecording
                ? "Recording in progress..."
                : isTranscribing
                  ? "Transcribing audio..."
                : voiceNoteUri
                  ? `Recorded${voiceNoteDurationMs ? ` (${Math.round(voiceNoteDurationMs / 1000)}s)` : ""}`
                  : "No recording yet"}
            </Text>
            <View style={styles.buttonRow}>
              <Pressable
                style={[styles.secondaryButton, isRecording && styles.buttonDisabled]}
                disabled={isRecording}
                onPress={startRecording}
              >
                <Text style={styles.secondaryButtonText}>Start Recording</Text>
              </Pressable>
              <Pressable
                style={[styles.secondaryButton, !isRecording && styles.buttonDisabled]}
                disabled={!isRecording}
                onPress={stopRecording}
              >
                <Text style={styles.secondaryButtonText}>Stop Recording</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.voiceCaptureCard}>
            <Text style={styles.voiceCaptureTitle}>Job Photos</Text>
            <Text style={styles.voiceCaptureMeta}>
              {photoUris.length > 0 ? `${photoUris.length} photo(s) selected` : "No photos selected"}
            </Text>
            <View style={styles.buttonRow}>
              <Pressable style={styles.secondaryButton} onPress={captureFromCamera}>
                <Text style={styles.secondaryButtonText}>Use Camera</Text>
              </Pressable>
              <Pressable style={styles.secondaryButton} onPress={pickFromGallery}>
                <Text style={styles.secondaryButtonText}>Use Gallery</Text>
              </Pressable>
            </View>
            {photoUris.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.previewRow}>
                {photoUris.map((uri) => (
                  <View key={uri} style={styles.previewItem}>
                    <Image source={{ uri }} style={styles.previewImage} />
                    <Pressable style={styles.removePhotoButton} onPress={() => removePhoto(uri)}>
                      <Text style={styles.removePhotoButtonText}>X</Text>
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>

          <View style={styles.buttonRow}>
            <Pressable style={[styles.primaryButton, !canSubmit && styles.buttonDisabled]} disabled={!canSubmit} onPress={handleCreateJob}>
              <Text style={styles.primaryButtonText}>Create Job</Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={handleSaveOffline}>
              <Text style={styles.secondaryButtonText}>Save Offline</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Status</Text>
            <Text style={styles.statusValue}>{status}</Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Offline queue</Text>
            <Text style={styles.statusValue}>{queuedCount} pending</Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>API endpoint</Text>
            <Text style={styles.statusValue} numberOfLines={1}>
              {API_BASE_URL}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#081735" },
  content: { padding: 18, gap: 12 },
  landingHero: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: "#091B3F",
    borderWidth: 1,
    borderColor: "#173779",
    overflow: "hidden"
  },
  hero: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#091B3F",
    borderWidth: 1,
    borderColor: "#173779"
  },
  heroGraphicCircleA: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(34,122,255,0.22)",
    right: -70,
    top: -90
  },
  heroGraphicCircleB: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(153,196,255,0.14)",
    left: -55,
    bottom: -70
  },
  eyebrow: { color: "#94B9FF", fontWeight: "700", fontSize: 12, letterSpacing: 0.6, textTransform: "uppercase" },
  title: { fontSize: 30, fontWeight: "800", color: "#FFFFFF", marginTop: 6, lineHeight: 34, letterSpacing: -0.4 },
  subtitle: { color: "#D5E3FF", fontSize: 15, marginTop: 8, lineHeight: 21 },
  heroImage: { width: "100%", height: 190, borderRadius: 14, marginTop: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.25)" },
  progressRow: { flexDirection: "row", gap: 8 },
  progressPill: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#2B4F90",
    paddingVertical: 8,
    alignItems: "center",
    backgroundColor: "#102751"
  },
  progressPillActive: { backgroundColor: "#0B66FF", borderColor: "#0B66FF" },
  progressText: { fontSize: 12, color: "#C6D8FF", fontWeight: "700" },
  progressTextActive: { color: "#FFFFFF" },
  card: { backgroundColor: "#102751", borderRadius: 16, padding: 14, gap: 8, borderWidth: 1, borderColor: "#234A8F" },
  landingCard: { backgroundColor: "#102751", borderRadius: 18, padding: 16, gap: 10, borderWidth: 1, borderColor: "#234A8F" },
  landingHeading: { fontSize: 16, fontWeight: "800", color: "#FFFFFF", marginBottom: 4 },
  landingItem: { fontSize: 14, color: "#D7E4FF", lineHeight: 20 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  featureChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#1A3A73",
    borderWidth: 1,
    borderColor: "#3963A9",
    color: "#E4EEFF",
    fontSize: 12,
    fontWeight: "700"
  },
  ctaCard: { backgroundColor: "#0F2A5C", borderRadius: 18, padding: 16, gap: 8, borderWidth: 1, borderColor: "#2E58A6" },
  supportImage: { width: "100%", height: 110, borderRadius: 12, marginTop: 2, marginBottom: 2 },
  meta: { color: "#D7E4FF", fontSize: 12, fontWeight: "700" },
  backLink: { paddingHorizontal: 2 },
  backLinkText: { color: "#0B66FF", fontWeight: "700", fontSize: 13 },
  cardTitle: { fontSize: 18, fontWeight: "800", color: "#FFFFFF" },
  cardSubtitle: { fontSize: 13, color: "#D7E4FF", marginBottom: 4 },
  label: { fontSize: 13, color: "#D7E4FF", fontWeight: "700", marginTop: 2 },
  input: {
    borderWidth: 1,
    borderColor: "#295097",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: "#0C2148",
    fontSize: 15,
    color: "#FFFFFF"
  },
  multiline: { minHeight: 96, textAlignVertical: "top" },
  buttonRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  primaryButton: { flex: 1, backgroundColor: "#0B66FF", borderRadius: 12, paddingVertical: 13, alignItems: "center" },
  buttonDisabled: { opacity: 0.5 },
  primaryButtonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  secondaryButton: { flex: 1, borderWidth: 1, borderColor: "#73A6FF", borderRadius: 12, paddingVertical: 13, alignItems: "center", backgroundColor: "#0C2148" },
  secondaryButtonText: { color: "#D7E4FF", fontWeight: "700" },
  statusCard: { backgroundColor: "#102751", borderRadius: 16, padding: 14, gap: 8, borderWidth: 1, borderColor: "#234A8F" },
  statusRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  statusLabel: { color: "#ABC6FF", fontWeight: "600", fontSize: 13 },
  statusValue: { color: "#FFFFFF", fontWeight: "700", fontSize: 13, flexShrink: 1, textAlign: "right" }
  ,
  voiceCaptureCard: {
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2D5DAE",
    backgroundColor: "#0D244D",
    padding: 10,
    gap: 6
  },
  voiceCaptureTitle: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
  voiceCaptureMeta: { color: "#C7DCFF", fontSize: 12 }
  ,
  previewRow: { gap: 8, paddingTop: 8 },
  previewItem: { position: "relative" },
  previewImage: { width: 74, height: 74, borderRadius: 10, borderWidth: 1, borderColor: "#2D5DAE" }
  ,
  removePhotoButton: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#F25353",
    borderWidth: 1,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center"
  },
  removePhotoButtonText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800", lineHeight: 12 }
});
