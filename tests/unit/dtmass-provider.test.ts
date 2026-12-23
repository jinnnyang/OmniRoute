import assert from "node:assert/strict";
import test from "node:test";

import { dtmassProvider } from "../../open-sse/config/providers/registry/dtmass/index.ts";

test("AntDigital MaaS routes through the standard authenticated OpenAI/Responses endpoints", async () => {
  const { REGISTRY } = await import("../../open-sse/config/providerRegistry.ts");
  const { PROVIDER_ENDPOINTS } = await import("../../src/shared/constants/config.ts");
  const { APIKEY_PROVIDERS } = await import("../../src/shared/constants/providers/apikey/index.ts");
  const { AGGREGATOR_PROVIDER_IDS } = await import("../../src/shared/constants/providers.ts");

  assert.equal(REGISTRY.dtmass, dtmassProvider);
  assert.equal(dtmassProvider.format, "openai");
  assert.equal(dtmassProvider.executor, "default");
  assert.equal(dtmassProvider.authType, "apikey");
  assert.equal(dtmassProvider.authHeader, "bearer");
  assert.equal(dtmassProvider.baseUrl, "https://maas-api.antdigital.com/v1/chat/completions");
  assert.equal(dtmassProvider.responsesBaseUrl, "https://maas-api.antdigital.com/v1/responses");
  assert.equal(
    dtmassProvider.modelsUrl,
    "https://maas-api.antdigital.com/compatible-mode/v1/models"
  );
  assert.equal(PROVIDER_ENDPOINTS.dtmass, dtmassProvider.baseUrl);
  assert.equal(APIKEY_PROVIDERS.dtmass.passthroughModels, true);
  assert.equal(AGGREGATOR_PROVIDER_IDS.has("dtmass"), true);
  const flash1214 = dtmassProvider.models.find((m) => m.id === "deepseek-v4.1-flash-1214");
  assert.ok(flash1214, "newest DeepSeek Flash should be in the chat registry");
  assert.equal(flash1214.supportsVision, true);
  assert.equal(flash1214.contextLength, 1_000_000);
  const textOnly = dtmassProvider.models.find((m) => m.id === "deepseek-v4-pro");
  assert.equal(textOnly?.supportsVision, false);
  assert.equal(
    dtmassProvider.models.some((m) => m.id === "qwen-image-2.0"),
    false,
    "image models must not be registered as chat models"
  );
});

test("dtmass catalog classifies chat vision, embedding, image, video and decision models", async () => {
  const { DTMASS_CATALOG, enrichDtmassLiveModels, getDtmassCatalogModel } =
    await import("../../open-sse/config/providers/registry/dtmass/catalog.ts");
  const { getEmbeddingProvider } = await import("../../open-sse/config/embeddingRegistry.ts");
  const { getImageProvider } = await import("../../open-sse/config/imageRegistry.ts");
  const { getVideoProvider } = await import("../../open-sse/config/videoRegistry.ts");

  assert.equal(DTMASS_CATALOG.length, 84);
  assert.equal(getDtmassCatalogModel("deepseek-v4.1-flash-1214")?.kind, "chat");
  assert.equal(getDtmassCatalogModel("deepseek-v4.1-flash-1214")?.supportsVision, true);
  assert.deepEqual(getDtmassCatalogModel("text-embedding-v4")?.inputModalities, ["text"]);
  assert.equal(getDtmassCatalogModel("qwen-image-2.0")?.kind, "image");
  assert.equal(getDtmassCatalogModel("wan2.7-t2v")?.kind, "video");
  assert.equal(getDtmassCatalogModel("lingdt-decision-1.0")?.kind, "decision");
  assert.equal(getDtmassCatalogModel("lingdt-decision-fast-1.0")?.kind, "decision");
  assert.equal(getDtmassCatalogModel("lingdt-ocr-1.1")?.kind, "ocr");
  assert.equal(getDtmassCatalogModel("qwen3.5-ocr")?.kind, "ocr");
  assert.equal(getDtmassCatalogModel("qwen-vl-ocr-2025-11-20")?.kind, "ocr");

  const decisionEnriched = enrichDtmassLiveModels([{ id: "lingdt-decision-1.0" }]) as Array<
    Record<string, unknown>
  >;
  assert.deepEqual(decisionEnriched[0].supportedEndpoints, ["decisions"]);
  const { classifyModelSupportedEndpoints } =
    await import("../../src/shared/constants/modelSupportedEndpoints.ts");
  assert.equal(
    classifyModelSupportedEndpoints(decisionEnriched[0].supportedEndpoints as string[]).type,
    "decisions"
  );

  const audioEnriched = enrichDtmassLiveModels([
    { id: "qwen3-tts-flash" },
    { id: "qwen3-asr-flash" },
    { id: "lingdt-ocr-1.1" },
  ]) as Array<Record<string, unknown>>;
  assert.deepEqual(audioEnriched[0].supportedEndpoints, ["audio-speech"]);
  assert.equal(
    classifyModelSupportedEndpoints(audioEnriched[0].supportedEndpoints as string[]).subtype,
    "speech"
  );
  assert.deepEqual(audioEnriched[1].supportedEndpoints, ["audio-transcriptions"]);
  assert.equal(
    classifyModelSupportedEndpoints(audioEnriched[1].supportedEndpoints as string[]).subtype,
    "transcription"
  );
  assert.deepEqual(audioEnriched[2].supportedEndpoints, ["ocr"]);
  assert.equal(
    classifyModelSupportedEndpoints(audioEnriched[2].supportedEndpoints as string[]).type,
    "ocr"
  );

  const enriched = enrichDtmassLiveModels([
    { id: "deepseek-v4.1-flash-1214" },
    { id: "text-embedding-v4" },
    { id: "qwen-image-2.0" },
    { id: "wan2.7-t2v" },
    { id: "unknown-future-model" },
  ]) as Array<Record<string, unknown>>;
  assert.deepEqual(enriched[0].supportedEndpoints, ["chat"]);
  assert.equal(enriched[0].supportsVision, true);
  assert.deepEqual(enriched[1].supportedEndpoints, ["embeddings"]);
  assert.equal(enriched[1].modelType, "embedding");
  assert.equal(enriched[1].dimensions, 1024);
  assert.deepEqual(enriched[2].supportedEndpoints, ["images"]);
  assert.equal(enriched[2].modelType, "image");
  assert.deepEqual(enriched[3].supportedEndpoints, ["videos"]);
  assert.equal(enriched[4].supportedEndpoints, undefined);

  assert.ok(getEmbeddingProvider("dtmass")?.models.some((m) => m.id === "text-embedding-v4"));
  assert.ok(getImageProvider("dtmass")?.models.some((m) => m.id === "qwen-image-2.0"));
  assert.ok(getVideoProvider("dtmass")?.models.some((m) => m.id === "wan2.7-t2v"));
});

test("dtmass keeps Chat Completions by default and routes Responses requests natively", async () => {
  const { DefaultExecutor } = await import("../../open-sse/executors/default.ts");
  const { resolveAlternateFormat } =
    await import("../../open-sse/config/providers/alternateFormats.ts");
  const { resolveChatCoreTargetFormat } =
    await import("../../open-sse/handlers/chatCore/targetFormat.ts");
  const { resolveExecutionCredentials } =
    await import("../../open-sse/handlers/chatCore/executionCredentials.ts");
  const { FORMATS } = await import("../../open-sse/translator/formats.ts");

  const executor = new DefaultExecutor("dtmass");
  assert.equal(
    executor.buildUrl("deepseek-flash", true, 0, { apiKey: "sk-test" } as never),
    "https://maas-api.antdigital.com/v1/chat/completions"
  );

  const responsesAlt = resolveAlternateFormat(dtmassProvider, {
    targetFormat: "openai-responses",
  });
  assert.equal(responsesAlt?.baseUrl, "https://maas-api.antdigital.com/v1/responses");

  const resolved = resolveChatCoreTargetFormat({
    provider: "dtmass",
    resolvedModel: "deepseek-flash",
    apiFormat: undefined,
    sourceFormat: FORMATS.OPENAI_RESPONSES,
    customModelTargetFormat: undefined,
    providerSpecificData: {},
  });
  assert.equal(resolved.targetFormat, FORMATS.OPENAI_RESPONSES);

  const creds = resolveExecutionCredentials({
    credentials: { apiKey: "sk-test", providerSpecificData: {} },
    nativeCodexPassthrough: false,
    endpointPath: "/v1/responses",
    targetFormat: FORMATS.OPENAI_RESPONSES,
    provider: "dtmass",
    ccSessionId: null,
  }) as { providerSpecificData: Record<string, unknown> };
  assert.equal(creds.providerSpecificData.targetFormat, "openai-responses");

  assert.equal(
    executor.buildUrl("deepseek-flash", true, 0, {
      apiKey: "sk-test",
      providerSpecificData: { targetFormat: "openai-responses" },
    } as never),
    "https://maas-api.antdigital.com/v1/responses"
  );
});

test("dtmass models have USD pricing rows for cost statistics", async () => {
  const { getPricingForModel } = await import("../../src/shared/constants/pricing.ts");
  const { computeCostFromPricing } = await import("../../src/lib/usage/costCalculator.ts");

  const rows = getPricingForModel("dtmass", "deepseek-flash");
  assert.ok(rows, "deepseek-flash should have a dtmass pricing row");
  assert.equal(typeof rows.input, "number");
  assert.equal(typeof rows.output, "number");
  assert.equal(typeof rows.cached, "number");
  assert.ok(
    Math.abs(computeCostFromPricing(rows, { input: 1_000_000, output: 0 }) - 0.277778) < 1e-6
  );

  const tiered = getPricingForModel("dtmass", "qwen3.6-plus");
  assert.ok(tiered, "qwen3.6-plus should have a dtmass pricing row");
  const longCost = computeCostFromPricing(tiered, { input: 300_000, output: 0 });
  assert.ok(Math.abs(longCost - 0.3 * 1.111111) < 1e-6, `long-context cost was ${longCost}`);
});
