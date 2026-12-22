import type { RegistryEntry } from "../../shared.ts";
import { buildOpenAiCompatibleRegistryEntry } from "../../shared.ts";

export const dtmassProvider: RegistryEntry = buildOpenAiCompatibleRegistryEntry({
  id: "dtmass",
  alias: "dtmass",
  baseUrl: "https://maas-api.antdigital.com/v1/chat/completions",
  responsesBaseUrl: "https://maas-api.antdigital.com/v1/responses",
  modelsUrl: "https://maas-api.antdigital.com/compatible-mode/v1/models",
  models: [],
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
