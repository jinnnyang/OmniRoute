import { Buffer } from "node:buffer";
import type { AudioProvider } from "../config/audioRegistry.ts";
import { audioErrorResponse, upstreamErrorResponse } from "../utils/audioResponse.ts";
import { CORS_HEADERS } from "../utils/cors.ts";
import { fetchRemoteMedia } from "../utils/remoteMediaFetch.ts";

const MAX_UPLOAD_BYTES = 50_000_000;
const POLL_MAX_ATTEMPTS = 30;
const POLL_INTERVAL_MS = 1000;

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as JsonRecord) : {};
}

function inferAudioMime(file: Blob & { name?: unknown }): string {
  if (typeof file.type === "string" && file.type.startsWith("audio/")) return file.type;
  const name = typeof file.name === "string" ? file.name.toLowerCase() : "";
  const ext = name.includes(".") ? name.split(".").pop() : "";
  switch (ext) {
    case "mp3":
      return "audio/mpeg";
    case "wav":
      return "audio/wav";
    case "m4a":
      return "audio/mp4";
    case "ogg":
    case "oga":
      return "audio/ogg";
    case "webm":
      return "audio/webm";
    case "flac":
      return "audio/flac";
    default:
      return "application/octet-stream";
  }
}

async function toDataUrl(file: Blob & { name?: unknown }): Promise<string> {
  const bytes = Buffer.from(await file.arrayBuffer());
  return `data:${inferAudioMime(file)};base64,${bytes.toString("base64")}`;
}

function extractSyncText(data: JsonRecord): string {
  const output = asRecord(data.output);
  const choices = Array.isArray(output.choices) ? output.choices : [];
  const message = asRecord(asRecord(choices[0]).message);
  const content = message.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        const text = asRecord(part).text;
        return typeof text === "string" ? text : "";
      })
      .filter(Boolean)
      .join("");
  }
  return "";
}

function extractFiletransText(data: JsonRecord): string {
  const transcripts = Array.isArray(data.transcripts) ? data.transcripts : [];
  return transcripts
    .map((item) => {
      const record = asRecord(item);
      const text = record.text;
      return typeof text === "string" ? text : "";
    })
    .filter(Boolean)
    .join("\n");
}

function authHeaders(token: string | null | undefined, extra: Record<string, string> = {}) {
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

function sleep(ms: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error("aborted"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error("aborted"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function transcribeWithSyncEndpoint(args: {
  providerConfig: AudioProvider;
  modelId: string;
  token: string | null | undefined;
  dataUrl: string;
  language: string | null;
  signal?: AbortSignal | null;
}): Promise<Response> {
  const { providerConfig, modelId, token, dataUrl, language, signal } = args;
  const body: Record<string, unknown> = {
    model: modelId,
    input: {
      messages: [{ role: "user", content: [{ audio: dataUrl }] }],
    },
    parameters: {
      asr_options: {
        enable_lid: true,
        enable_itn: false,
        ...(language ? { language } : {}),
      },
    },
  };
  const res = await fetch(providerConfig.baseUrl, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(body),
    signal: signal ?? undefined,
    redirect: "error",
  });
  if (!res.ok) return upstreamErrorResponse(res, await res.text());

  const data = asRecord(await res.json().catch(() => null));
  if (data.code) {
    const message = typeof data.message === "string" && data.message ? data.message : data.code;
    return audioErrorResponse(502, `DashScope ASR error: ${String(message)}`);
  }
  const text = extractSyncText(data);
  if (!text) return audioErrorResponse(502, "DashScope ASR returned no transcript");
  return Response.json({ text }, { headers: { ...CORS_HEADERS } });
}

async function transcribeWithFiletransEndpoint(args: {
  providerConfig: AudioProvider;
  modelId: string;
  token: string | null | undefined;
  dataUrl: string;
  language: string | null;
  signal?: AbortSignal | null;
}): Promise<Response> {
  const { providerConfig, modelId, token, dataUrl, language, signal } = args;
  const origin = new URL(providerConfig.baseUrl).origin;
  const submitUrl = `${origin}/api/v1/services/audio/asr/transcription`;
  const submit = await fetch(submitUrl, {
    method: "POST",
    headers: authHeaders(token, { "X-DashScope-Async": "enable" }),
    body: JSON.stringify({
      model: modelId,
      input: { file_url: dataUrl },
      parameters: {
        channel_id: [0],
        enable_itn: false,
        ...(language ? { language } : {}),
      },
    }),
    signal: signal ?? undefined,
    redirect: "error",
  });
  if (!submit.ok) return upstreamErrorResponse(submit, await submit.text());

  const submitted = asRecord(await submit.json().catch(() => null));
  const taskId = asRecord(submitted.output).task_id;
  if (typeof taskId !== "string" || !taskId) {
    return audioErrorResponse(502, "DashScope ASR did not return a task id");
  }

  let transcriptionUrl = "";
  for (let attempt = 0; attempt < POLL_MAX_ATTEMPTS; attempt += 1) {
    const poll = await fetch(`${origin}/api/v1/tasks/${encodeURIComponent(taskId)}`, {
      method: "GET",
      headers: authHeaders(token),
      signal: signal ?? undefined,
      redirect: "error",
    });
    if (!poll.ok) return upstreamErrorResponse(poll, await poll.text());
    const status = asRecord(await poll.json().catch(() => null));
    const output = asRecord(status.output);
    const taskStatus = output.task_status;
    if (taskStatus === "SUCCEEDED") {
      const result = asRecord(output.result);
      if (typeof result.transcription_url === "string" && result.transcription_url) {
        transcriptionUrl = result.transcription_url;
      }
      break;
    }
    if (taskStatus === "FAILED" || taskStatus === "CANCELED") {
      return audioErrorResponse(502, `DashScope ASR task ${taskStatus}`);
    }
    if (attempt < POLL_MAX_ATTEMPTS - 1) await sleep(POLL_INTERVAL_MS, signal);
  }
  if (!transcriptionUrl) return audioErrorResponse(502, "DashScope ASR task did not finish");

  const downloaded = await fetchRemoteMedia(transcriptionUrl, {
    guard: "public-only",
    pinDns: true,
    maxBytes: 50 * 1024 * 1024,
  });
  let parsed: JsonRecord;
  try {
    parsed = asRecord(JSON.parse(downloaded.buffer.toString("utf8")));
  } catch {
    return audioErrorResponse(502, "DashScope ASR returned invalid transcription JSON");
  }
  const text = extractFiletransText(parsed);
  if (!text) return audioErrorResponse(502, "DashScope ASR returned no transcript");
  return Response.json({ text }, { headers: { ...CORS_HEADERS } });
}

export async function handleDashscopeTranscription(
  providerConfig: AudioProvider,
  file: Blob & { name?: unknown },
  modelId: string | null,
  token: string | null | undefined,
  formData: FormData,
  signal?: AbortSignal | null
): Promise<Response> {
  if (!modelId) return audioErrorResponse(400, "Missing transcription model");
  if (file.size > MAX_UPLOAD_BYTES) {
    return audioErrorResponse(413, "DashScope ASR accepts files up to 50 MB");
  }
  const languageValue = formData.get("language");
  const language =
    typeof languageValue === "string" && languageValue.trim() ? languageValue.trim() : null;
  if (language && !/^[a-z]{2,3}(?:-[a-z0-9]{1,8})*$/i.test(language)) {
    return audioErrorResponse(400, "Invalid transcription language");
  }

  try {
    const dataUrl = await toDataUrl(file);
    return modelId.toLowerCase().includes("filetrans")
      ? await transcribeWithFiletransEndpoint({
          providerConfig,
          modelId,
          token,
          dataUrl,
          language,
          signal,
        })
      : await transcribeWithSyncEndpoint({
          providerConfig,
          modelId,
          token,
          dataUrl,
          language,
          signal,
        });
  } catch (error) {
    if (error instanceof Error && error.message === "aborted") {
      return audioErrorResponse(499, "DashScope ASR request was cancelled");
    }
    return audioErrorResponse(502, "DashScope ASR request failed");
  }
}
