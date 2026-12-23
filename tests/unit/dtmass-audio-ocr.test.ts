import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { setPinnedFetchTestOverride } from "../../src/shared/network/remoteImageFetch.ts";

const { handleAudioSpeech } = await import("../../open-sse/handlers/audioSpeech.ts");
const { handleAudioTranscription } = await import("../../open-sse/handlers/audioTranscription.ts");
const { getSpeechProvider, getTranscriptionProvider, parseSpeechModel, parseTranscriptionModel } =
  await import("../../open-sse/config/audioRegistry.ts");
const { DTMASS_OCR_TRANSFORMATION, OCR_PROVIDERS, getOcrTransformation, parseOcrModel } =
  await import("../../open-sse/config/ocrRegistry.ts");

const DASH_URL =
  "https://maas-api.antdigital.com/api/v1/services/aigc/multimodal-generation/generation";
const OCR_URL = "https://maas-api.antdigital.com/v1/chat/completions";

type Captured = { url: string; init: RequestInit };
const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  setPinnedFetchTestOverride(undefined);
});

function installFetch(responses: Array<() => Response>): Captured[] {
  const calls: Captured[] = [];
  const mock = (async (url: string | URL | Request, init: RequestInit = {}) => {
    calls.push({ url: String(url), init });
    const next = responses.shift();
    if (!next) throw new Error(`unexpected fetch: ${String(url)}`);
    return next();
  }) as typeof fetch;
  globalThis.fetch = mock;
  setPinnedFetchTestOverride(mock);
  return calls;
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

test("dtmass registers DashScope TTS, ASR and OCR providers", () => {
  const speech = getSpeechProvider("dtmass");
  assert.ok(speech);
  assert.equal(speech.format, "dashscope-multimodal-tts");
  assert.equal(speech.baseUrl, DASH_URL);
  assert.equal(speech.defaultVoice, "Cherry");
  assert.deepEqual(
    speech.models.map((m: { id: string }) => m.id),
    ["qwen3-tts-flash"]
  );
  assert.deepEqual(parseSpeechModel("dtmass/qwen3-tts-flash"), {
    provider: "dtmass",
    model: "qwen3-tts-flash",
  });

  const transcription = getTranscriptionProvider("dtmass");
  assert.ok(transcription);
  assert.equal(transcription.format, "dashscope-asr");
  assert.equal(transcription.baseUrl, DASH_URL);
  assert.deepEqual(
    transcription.models.map((m: { id: string }) => m.id),
    ["qwen3-asr-flash", "qwen3-asr-flash-filetrans"]
  );
  assert.deepEqual(parseTranscriptionModel("dtmass/qwen3-asr-flash"), {
    provider: "dtmass",
    model: "qwen3-asr-flash",
  });

  assert.equal(OCR_PROVIDERS.dtmass.baseUrl, OCR_URL);
  assert.equal(getOcrTransformation("dtmass"), DTMASS_OCR_TRANSFORMATION);
  assert.deepEqual(parseOcrModel("dtmass/lingdt-ocr-1.1"), {
    provider: "dtmass",
    model: "lingdt-ocr-1.1",
  });
});

test("dtmass Qwen3 TTS calls multimodal-generation and returns downloaded WAV audio", async () => {
  const calls = installFetch([
    () =>
      jsonResponse({
        output: {
          audio: {
            data: "",
            url: "http://8.8.8.8/tts/result.wav",
          },
        },
      }),
    () =>
      new Response(new Uint8Array([0x52, 0x49, 0x46, 0x46]), {
        status: 200,
        headers: { "content-type": "audio/wav" },
      }),
  ]);

  const res = await handleAudioSpeech({
    body: { model: "dtmass/qwen3-tts-flash", input: "你好，世界" },
    credentials: { apiKey: "sk-dt" },
  });

  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "audio/wav");
  assert.deepEqual(Array.from(new Uint8Array(await res.arrayBuffer())), [0x52, 0x49, 0x46, 0x46]);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, DASH_URL);
  assert.equal((calls[0].init.headers as Record<string, string>).Authorization, "Bearer sk-dt");
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
    model: "qwen3-tts-flash",
    input: { text: "你好，世界", voice: "Cherry" },
  });
  assert.equal(calls[1].url, "http://8.8.8.8/tts/result.wav");
});

test("dtmass Qwen3 ASR sync sends uploaded audio as a data URL and returns text", async () => {
  const calls = installFetch([
    () =>
      jsonResponse({
        output: {
          choices: [
            {
              message: {
                content: [{ text: "欢迎使用阿里云。" }],
              },
            },
          ],
        },
      }),
  ]);
  const formData = new FormData();
  formData.set("model", "dtmass/qwen3-asr-flash");
  formData.set("file", new Blob([new Uint8Array([1, 2, 3])], { type: "audio/wav" }), "test.wav");

  const res = await handleAudioTranscription({
    formData,
    credentials: { apiKey: "sk-dt" },
  });

  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { text: "欢迎使用阿里云。" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, DASH_URL);
  assert.equal((calls[0].init.headers as Record<string, string>).Authorization, "Bearer sk-dt");
  const sent = JSON.parse(String(calls[0].init.body));
  assert.equal(sent.model, "qwen3-asr-flash");
  assert.equal(sent.input.messages[0].content[0].audio, "data:audio/wav;base64,AQID");
  assert.equal(sent.parameters.asr_options.enable_lid, true);
});

test("dtmass Qwen3 ASR filetrans polls the task and parses transcription JSON", async () => {
  const calls = installFetch([
    () => jsonResponse({ output: { task_id: "task-1" } }),
    () =>
      jsonResponse({
        output: {
          task_status: "SUCCEEDED",
          result: { transcription_url: "http://8.8.8.8/result.json" },
        },
      }),
    () =>
      new Response(JSON.stringify({ transcripts: [{ text: "欢迎使用阿里云。" }] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
  ]);
  const formData = new FormData();
  formData.set("model", "dtmass/qwen3-asr-flash-filetrans");
  formData.set("file", new Blob([new Uint8Array([1, 2, 3])], { type: "audio/mpeg" }), "a.mp3");

  const res = await handleAudioTranscription({
    formData,
    credentials: { apiKey: "sk-dt" },
  });

  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { text: "欢迎使用阿里云。" });
  assert.equal(calls.length, 3);
  assert.equal(
    calls[0].url,
    "https://maas-api.antdigital.com/api/v1/services/audio/asr/transcription"
  );
  assert.equal((calls[0].init.headers as Record<string, string>)["X-DashScope-Async"], "enable");
  const submitted = JSON.parse(String(calls[0].init.body));
  assert.equal(submitted.model, "qwen3-asr-flash-filetrans");
  assert.equal(submitted.input.file_url, "data:audio/mpeg;base64,AQID");
  assert.equal(calls[1].url, "https://maas-api.antdigital.com/api/v1/tasks/task-1");
  assert.equal(calls[2].url, "http://8.8.8.8/result.json");
});

test("dtmass OCR transformation maps Mistral document requests to chat completions", () => {
  const { url, init } = DTMASS_OCR_TRANSFORMATION.buildRequest({
    baseUrl: OCR_URL,
    token: "sk-dt",
    body: { document: { type: "document_url", document_url: "https://x/doc.png" } },
    modelId: "lingdt-ocr-1.1",
  });
  assert.equal(url, OCR_URL);
  assert.equal((init.headers as Record<string, string>).Authorization, "Bearer sk-dt");
  assert.deepEqual(JSON.parse(String(init.body)), {
    model: "lingdt-ocr-1.1",
    messages: [
      {
        role: "user",
        content: [{ type: "image_url", image_url: { url: "https://x/doc.png" } }],
      },
    ],
  });

  const markdown = DTMASS_OCR_TRANSFORMATION.parseResponse({
    model: "lingdt-ocr-1.1",
    choices: [{ message: { content: "# 标题\n正文" } }],
    usage: { prompt_tokens: 5, completion_tokens: 10 },
  });
  assert.deepEqual(markdown.pages, [{ index: 0, markdown: "# 标题\n正文" }]);
  assert.equal(markdown.model, "lingdt-ocr-1.1");

  const structured = DTMASS_OCR_TRANSFORMATION.parseResponse({
    choices: [
      {
        message: {
          content: JSON.stringify({
            pages: [{ index: 0, markdown: "第一页" }],
            model: "qwen3.5-ocr",
          }),
        },
      },
    ],
  });
  assert.deepEqual(structured.pages, [{ index: 0, markdown: "第一页" }]);
  assert.equal(structured.model, "qwen3.5-ocr");
});
