import type { RegistryEntry, RegistryModel } from "../../shared.ts";
import { buildOpenAiCompatibleRegistryEntry } from "../../shared.ts";
import { DTMASS_CATALOG } from "./catalog.ts";

const dtmassChatModels: RegistryModel[] = DTMASS_CATALOG.filter(
  (model) => model.kind === "chat"
).map((model) => ({
  id: model.id,
  name: model.name,
  ...(typeof model.contextLength === "number" ? { contextLength: model.contextLength } : {}),
  ...(typeof model.maxOutputTokens === "number" ? { maxOutputTokens: model.maxOutputTokens } : {}),
  ...(typeof model.supportsVision === "boolean" ? { supportsVision: model.supportsVision } : {}),
  ...(typeof model.supportsVideo === "boolean" ? { supportsVideo: model.supportsVideo } : {}),
  ...(model.inputModalities.includes("audio") ? { supportsAudio: true } : {}),
}));

export const dtmassProvider: RegistryEntry = buildOpenAiCompatibleRegistryEntry({
  id: "dtmass",
  alias: "dtmass",
  baseUrl: "https://maas-api.antdigital.com/v1/chat/completions",
  responsesBaseUrl: "https://maas-api.antdigital.com/v1/responses",
  modelsUrl: "https://maas-api.antdigital.com/compatible-mode/v1/models",
  models: dtmassChatModels,
  passthroughModels: true,
  alternateFormats: [
    {
      format: "openai-responses",
      baseUrl: "https://maas-api.antdigital.com/v1/responses",
      authHeader: "bearer",
      label: "OpenAI Responses",
    },
  ],
});
