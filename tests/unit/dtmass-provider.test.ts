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
  assert.deepEqual(dtmassProvider.models, []);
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
