/**
 * AntDigital DTMaaS model catalog metadata.
 *
 * Source: AntDigital MaaS public model directory
 *   GET https://maas.antdigital.com/api/v1/model-service/public/page-list?page=1&pageSize=999
 *   plus the per-key model list from GET https://maas-api.antdigital.com/compatible-mode/v1/models
 *   (checked 2026-12-22; 80 models visible to the configured keys, plus public
 *   `lingdt-decision-fast-1.0` and OCR entries `lingdt-ocr-1.1`, `qwen3.5-ocr`,
 *   `qwen-vl-ocr-2025-11-20`).
 *
 * The OpenAI-compatible /models endpoint returns only ids. This catalog carries the
 * modality and limit metadata documented by the model directory so model sync can
 * classify chat / embedding / image / video / audio / rerank / decision models instead
 * of registering every entry as a text chat model.
 */

export type DtmassModelKind =
  "chat" | "embedding" | "image" | "video" | "audio" | "rerank" | "decision" | "ocr";

export type DtmassInputModality = "text" | "image" | "video" | "audio" | "file";

export interface DtmassCatalogModel {
  id: string;
  name: string;
  kind: DtmassModelKind;
  inputModalities: readonly DtmassInputModality[];
  contextLength?: number;
  maxOutputTokens?: number;
  supportsVision?: boolean;
  supportsVideo?: boolean;
  dimensions?: number;
}

/** Models visible from AntDigital's compatible-mode /models endpoint (2026-12-22). */
export const DTMASS_CATALOG: readonly DtmassCatalogModel[] = [
  {
    id: "deepseek-v4.1-flash-1214",
    name: "DeepSeek-V4.1-Flash-1214",
    kind: "chat",
    inputModalities: ["text", "image"],
    contextLength: 1000000,
    maxOutputTokens: 384000,
    supportsVision: true,
    supportsVideo: false,
  },
  {
    id: "happywan-prime",
    name: "HappyWan-Prime",
    kind: "video",
    inputModalities: ["text", "image", "video", "audio"],
  },
  {
    id: "happywan",
    name: "HappyWan",
    kind: "video",
    inputModalities: ["text", "image", "video", "audio"],
  },
  {
    id: "minimax-m4",
    name: "MiniMax-M4",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    maxOutputTokens: 256000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "ling-3.2-air",
    name: "Ling-3.2-air",
    kind: "chat",
    inputModalities: ["text", "image"],
    contextLength: 1024000,
    maxOutputTokens: 256000,
    supportsVision: true,
    supportsVideo: false,
  },
  {
    id: "glm-5.4",
    name: "GLM 5.4",
    kind: "chat",
    inputModalities: ["text", "image", "video", "file"],
    contextLength: 1000000,
    maxOutputTokens: 128000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "qwen-audio-3.1-tts-next",
    name: "Qwen-Audio-3.1-TTS-Next",
    kind: "audio",
    inputModalities: ["text", "audio"],
  },
  {
    id: "ling-3.1-flash",
    name: "Ling-3.1-Flash",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 1000000,
    maxOutputTokens: 256000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "qwen4-max",
    name: "Qwen4-Max",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    maxOutputTokens: 128000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "lingsante-3.1-air-vl",
    name: "LingSante-3.1-air-VL",
    kind: "chat",
    inputModalities: ["text", "image"],
    contextLength: 256000,
    maxOutputTokens: 32000,
    supportsVision: true,
    supportsVideo: false,
  },
  {
    id: "lingsante-medguard-4b",
    name: "LingSante-MedGuard-4B",
    kind: "chat",
    inputModalities: ["text", "image"],
    contextLength: 64000,
    maxOutputTokens: 2000,
    supportsVision: true,
    supportsVideo: false,
  },
  {
    id: "minimax-h3-image-highspeed",
    name: "MiniMax-H3-Image-Highspeed",
    kind: "image",
    inputModalities: ["text", "image"],
  },
  {
    id: "lingsante-3.1-flash",
    name: "LingSante-3.1-flash",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 1024000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "minimax-h3-image",
    name: "MiniMax-H3-Image",
    kind: "image",
    inputModalities: ["text", "image"],
  },
  {
    id: "ling-3.2-flash",
    name: "Ling-3.2-flash",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    maxOutputTokens: 256000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "lingdt-decision-fast-1.0",
    name: "LingDT-Decision-Fast-1.0",
    kind: "decision",
    inputModalities: ["text"],
  },
  {
    id: "lingdt-decision-1.1-4b",
    name: "LingDT-Decision-1.1-4B",
    kind: "decision",
    inputModalities: ["text"],
  },
  {
    id: "lingdt-decision-1.1-27b",
    name: "LingDT-Decision-1.1-27B",
    kind: "decision",
    inputModalities: ["text"],
  },
  {
    id: "deepseek-v4.1-flash-1017",
    name: "DeepSeek-V4.1-Flash-1017",
    kind: "chat",
    inputModalities: ["text", "image"],
    contextLength: 1000000,
    maxOutputTokens: 384000,
    supportsVision: true,
    supportsVideo: false,
  },
  {
    id: "kimi-k3.1-pro",
    name: "Kimi K3.1 Pro",
    kind: "chat",
    inputModalities: ["text", "image"],
    contextLength: 1000000,
    maxOutputTokens: 1000000,
    supportsVision: true,
    supportsVideo: false,
  },
  {
    id: "lingdt-decision-1.0",
    name: "LingDT-Decision-1.0",
    kind: "decision",
    inputModalities: ["text"],
  },
  {
    id: "minimax-h3-fast",
    name: "MiniMax-H3-Fast",
    kind: "video",
    inputModalities: ["text", "image", "video"],
  },
  {
    id: "minimax-m3.1-flash",
    name: "MiniMax M3.1 Flash",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    maxOutputTokens: 528000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "ling-3.0-flash-sante",
    name: "Ling-3.0-flash-Sante",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 262000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "ling-3.0-flash-vl",
    name: "Ling-3.0-flash-VL",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek-V4.1-Flash",
    kind: "chat",
    inputModalities: ["text", "image"],
    contextLength: 1000000,
    maxOutputTokens: 384000,
    supportsVision: true,
    supportsVideo: false,
  },
  {
    id: "kimi-k3",
    name: "Kimi K3",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    maxOutputTokens: 1000000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "qwen3.8-flash",
    name: "Qwen3.8-Flash",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    maxOutputTokens: 128000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "glm-5.3-flash",
    name: "GLM-5.3-Flash",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "deepseek-v4-pro-0813",
    name: "DeepSeek-V4-Pro-0813",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 1000000,
    maxOutputTokens: 384000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "ling-3.0-flash-fin",
    name: "Ling-3.0-flash-Fin",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 256000,
    maxOutputTokens: 256000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "deepseek-v4-flash-0731",
    name: "DeepSeek-V4-Flash-0731",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 1000000,
    maxOutputTokens: 384000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "qwen3.8-max",
    name: "Qwen3.8-Max",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 1000000,
    maxOutputTokens: 128000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "glm-5.3",
    name: "GLM-5.3",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 1000000,
    maxOutputTokens: 128000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "minimax-h3",
    name: "MiniMax-H3",
    kind: "video",
    inputModalities: ["text", "image", "video", "audio"],
  },
  {
    id: "lingdt-3.0-flash",
    name: "LingDT-3.0-flash",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 256000,
    maxOutputTokens: 32000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "glm-5.2",
    name: "GLM 5.2",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 1000000,
    maxOutputTokens: 128000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "minimax-m3",
    name: "MiniMax M3",
    kind: "chat",
    inputModalities: ["text", "image", "video", "file"],
    contextLength: 1000000,
    maxOutputTokens: 512000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "kimi-k2.7-code",
    name: "Kimi K2.7 Code",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 256000,
    maxOutputTokens: 16000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "happyhorse-1.1-r2v",
    name: "HappyHorse-1.1-R2V",
    kind: "video",
    inputModalities: ["text", "image", "video"],
  },
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek-V4-Pro",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 1000000,
    maxOutputTokens: 384000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "step-3.7-flash",
    name: "Step 3.7 Flash",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 256000,
    maxOutputTokens: 256000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "qwen3.7-plus",
    name: "Qwen3.7-Plus",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    maxOutputTokens: 64000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "minimax-m2.7",
    name: "MiniMax M2.7",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 200000,
    maxOutputTokens: 131100,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "qwen3.7-max",
    name: "Qwen3.7-Max",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 1000000,
    maxOutputTokens: 64000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "lingdt-decision-vl-1.0-4b",
    name: "LingDT-Decision-VL-1.0-4B",
    kind: "decision",
    inputModalities: ["text", "image"],
  },
  {
    id: "lingdt-ocr-1.1",
    name: "LingDT-OCR-1.1",
    kind: "ocr",
    inputModalities: ["image"],
  },
  {
    id: "qwen3.5-ocr",
    name: "Qwen3.5-OCR",
    kind: "ocr",
    inputModalities: ["text", "image"],
  },
  {
    id: "qwen-vl-ocr-2025-11-20",
    name: "QwenVL-OCR-2025-11-20",
    kind: "ocr",
    inputModalities: ["text", "image"],
  },
  {
    id: "glm-5.1",
    name: "GLM 5.1",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 128000,
    maxOutputTokens: 200000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "kimi-k2.6",
    name: "Kimi K2.6",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 262000,
    maxOutputTokens: 262000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "happyhorse-1.1-t2v",
    name: "HappyHorse-1.1-T2V",
    kind: "video",
    inputModalities: ["text"],
  },
  { id: "qwen3-tts-flash", name: "Qwen3-TTS-Flash", kind: "audio", inputModalities: ["text"] },
  {
    id: "happyhorse-1.1-i2v",
    name: "HappyHorse-1.1-I2V",
    kind: "video",
    inputModalities: ["text", "image"],
  },
  { id: "wan2.7-t2v", name: "Wan2.7-T2V", kind: "video", inputModalities: ["text"] },
  { id: "qwen3-asr-flash", name: "Qwen3-ASR-Flash", kind: "audio", inputModalities: ["audio"] },
  { id: "wan2.7-i2v", name: "Wan2.7-I2V", kind: "video", inputModalities: ["text", "image"] },
  {
    id: "wan2.7-r2v",
    name: "Wan2.7-R2V",
    kind: "video",
    inputModalities: ["text", "image", "video"],
  },
  {
    id: "happyhorse-1.0-video-edit",
    name: "HappyHorse-1.0-video-edit",
    kind: "video",
    inputModalities: ["text", "image", "video"],
  },
  {
    id: "happyhorse-1.0-r2v",
    name: "HappyHorse-1.0-r2v",
    kind: "video",
    inputModalities: ["text", "image", "video"],
  },
  {
    id: "happyhorse-1.0-i2v",
    name: "HappyHorse-1.0-i2v",
    kind: "video",
    inputModalities: ["text", "image"],
  },
  {
    id: "qwen3.6-plus",
    name: "Qwen3.6-Plus",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    maxOutputTokens: 64000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "qwen-image-2.0",
    name: "Qwen-Image-2.0",
    kind: "image",
    inputModalities: ["text", "image"],
  },
  {
    id: "happyhorse-1.0-t2v",
    name: "Happyhorse-1.0-t2v",
    kind: "video",
    inputModalities: ["text"],
  },
  {
    id: "qwen-coder-turbo",
    name: "Qwen Coder Turbo",
    kind: "chat",
    inputModalities: ["text"],
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "qwen3-rerank",
    name: "Qwen3 Rerank",
    kind: "rerank",
    inputModalities: ["text"],
    contextLength: 30000,
  },
  {
    id: "text-embedding-v4",
    name: "Text Embedding v4",
    kind: "embedding",
    inputModalities: ["text"],
    contextLength: 4000,
    dimensions: 1024,
  },
  {
    id: "qwen3-asr-flash-filetrans",
    name: "Qwen3-ASR-Flash-Filetrans",
    kind: "audio",
    inputModalities: ["audio"],
  },
  {
    id: "wan2.7-videoedit",
    name: "Wan2.7-videoedit",
    kind: "video",
    inputModalities: ["text", "image", "video"],
  },
  { id: "wan2.6-t2i", name: "Wan2.6-T2I", kind: "image", inputModalities: ["text"] },
  { id: "wan2.7-image", name: "Wan2.7-image", kind: "image", inputModalities: ["text", "image"] },
  {
    id: "qwen3.5-27b",
    name: "qwen3.5-27b",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 256000,
    maxOutputTokens: 64000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "qwen3.6-flash",
    name: "qwen3.6-flash",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    maxOutputTokens: 65500,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "qwen3-coder-flash",
    name: "Qwen3-Coder-Flash",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 1000000,
    supportsVision: false,
    supportsVideo: false,
  },
  { id: "qwen-image-max", name: "Qwen-image-max", kind: "image", inputModalities: ["text"] },
  { id: "qwen-image-plus", name: "Qwen-image-plus", kind: "image", inputModalities: ["text"] },
  {
    id: "qwen3.5-plus",
    name: "Qwen3.5-Plus",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    maxOutputTokens: 64000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "MiniMax-M2.5",
    name: "MiniMax-M2.5",
    kind: "chat",
    inputModalities: ["text"],
    contextLength: 200000,
    maxOutputTokens: 131000,
    supportsVision: false,
    supportsVideo: false,
  },
  {
    id: "qwen3-vl-plus",
    name: "Qwen3-VL-Plus",
    kind: "chat",
    inputModalities: ["text", "image"],
    contextLength: 256000,
    maxOutputTokens: 32000,
    supportsVision: true,
    supportsVideo: false,
  },
  { id: "agentar_image_pro", name: "Agentar Image Pro", kind: "image", inputModalities: ["text"] },
  { id: "agentar_video_pro", name: "Agentar Video Pro", kind: "video", inputModalities: ["text"] },
  {
    id: "agentar_image_basic",
    name: "Agentar Image Basic",
    kind: "image",
    inputModalities: ["text"],
  },
  {
    id: "qwen3.7-flash",
    name: "Qwen3.7-Flash",
    kind: "chat",
    inputModalities: ["text", "image", "video"],
    contextLength: 1000000,
    maxOutputTokens: 128000,
    supportsVision: true,
    supportsVideo: true,
  },
  {
    id: "wan3.0-video",
    name: "万相3.0-视频生成",
    kind: "video",
    inputModalities: ["text", "image", "video"],
  },
];

const DTMASS_BY_ID = new Map(DTMASS_CATALOG.map((model) => [model.id, model]));

export function getDtmassCatalogModel(id: string): DtmassCatalogModel | undefined {
  return DTMASS_BY_ID.get(id);
}

export function dtmassSupportedEndpoints(model: DtmassCatalogModel): string[] {
  switch (model.kind) {
    case "chat":
      return ["chat"];
    case "embedding":
      return ["embeddings"];
    case "image":
      return ["images"];
    case "video":
      return ["videos"];
    case "rerank":
      return ["rerank"];
    case "decision":
      return ["decisions"];
    case "ocr":
      return ["ocr"];
    case "audio": {
      const lower = model.id.toLowerCase();
      return lower.includes("asr") || lower.includes("filetrans")
        ? ["audio-transcriptions"]
        : ["audio-speech"];
    }
  }
}

export function dtmassApiFormat(model: DtmassCatalogModel): string | undefined {
  switch (model.kind) {
    case "embedding":
      return "embeddings";
    case "image":
      return "images-generations";
    case "video":
      return "video";
    case "rerank":
      return "rerank";
    case "ocr":
      return "ocr";
    case "audio":
      return dtmassSupportedEndpoints(model)[0];
    default:
      return undefined;
  }
}

export function dtmassModelType(
  model: DtmassCatalogModel
): "embedding" | "image" | "rerank" | undefined {
  if (model.kind === "embedding") return "embedding";
  if (model.kind === "image") return "image";
  if (model.kind === "rerank") return "rerank";
  return undefined;
}

function catalogFields(model: DtmassCatalogModel): Record<string, unknown> {
  return {
    supportedEndpoints: dtmassSupportedEndpoints(model),
    endpointCapabilitySource: "declared",
    supportedInputTypes: [...model.inputModalities],
    ...(dtmassApiFormat(model) ? { apiFormat: dtmassApiFormat(model) } : {}),
    ...(dtmassModelType(model) ? { modelType: dtmassModelType(model) } : {}),
    ...(typeof model.contextLength === "number" ? { inputTokenLimit: model.contextLength } : {}),
    ...(typeof model.maxOutputTokens === "number"
      ? { outputTokenLimit: model.maxOutputTokens }
      : {}),
    ...(typeof model.supportsVision === "boolean" && model.kind === "chat"
      ? { supportsVision: model.supportsVision }
      : {}),
    ...(typeof model.supportsVideo === "boolean" && model.kind === "chat"
      ? { supportsVideo: model.supportsVideo }
      : {}),
    ...(typeof model.dimensions === "number" ? { dimensions: model.dimensions } : {}),
  };
}

/**
 * Add documented capability metadata to raw /models rows. Unknown ids pass through
 * unchanged so a newly added upstream model stays visible until the catalog is refreshed.
 */
export function enrichDtmassLiveModels<T extends { id?: unknown }>(
  models: readonly T[]
): Array<T | Record<string, unknown>> {
  return models.map((model) => {
    const id = typeof model?.id === "string" ? model.id : "";
    const entry = id ? getDtmassCatalogModel(id) : undefined;
    if (!entry) return model;
    return { ...model, ...catalogFields(entry) };
  });
}
