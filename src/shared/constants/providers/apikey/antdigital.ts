/**
 * AntDigital DTMaaS (蚂蚁数科大模型服务平台, https://maas.antdigital.com) —
 * OpenAI-compatible aggregator gateway.
 *
 * Endpoints (docs: https://maas.antdigital.com/docs/intro):
 * - chat:    https://maas-api.antdigital.com/v1/chat/completions
 * - responses: https://maas-api.antdigital.com/v1/responses
 * - models:  https://maas-api.antdigital.com/compatible-mode/v1/models
 * Auth: Authorization: Bearer <MAAS_API_KEY>
 *
 * The model catalog is per-key (80 models seen on the current key), so discovery is
 * left to modelsUrl with passthroughModels enabled.
 */
export const APIKEY_PROVIDERS_ANTDIGITAL = {
  dtmass: {
    id: "dtmass",
    serviceKinds: ["llm"],
    alias: "dtmass",
    name: "AntDigital MaaS",
    icon: "hub",
    color: "#1677FF",
    textIcon: "DT",
    passthroughModels: true,
    website: "https://maas.antdigital.com",
    hasFree: false,
    authHint:
      "Create an API key in the AntDigital MaaS console (https://maas.antdigital.com) under API Key, then paste it here.",
    apiHint:
      "Use https://maas-api.antdigital.com/v1 with your MaaS API key. Chat Completions and OpenAI Responses are supported (Responses: https://maas-api.antdigital.com/v1/responses).",
  },
};
