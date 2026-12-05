import { test } from "node:test";
import assert from "node:assert/strict";
import { VOLCENGINE_AGENT_PLAN_MODELS } from "../../open-sse/config/providers/registry/volcengine/agent/index.ts";

/**
 * Volcengine Agent Plan registry invariants after the 2026-11-20 generation
 * cleanup. The Plan API (/api/plan/v3) has no /models listing endpoint, so this
 * static registry IS the catalog — a stale entry silently routes users to a
 * model the upstream no longer serves.
 */
test("volcengine agent-plan: the routed current generation is advertised with windows", () => {
  const ids = new Set(VOLCENGINE_AGENT_PLAN_MODELS.map((m) => m.id));
  for (const current of [
    "glm-5.3",
    "glm-5.3-flash",
    "kimi-k3",
    "doubao-seed-2.1-turbo",
    "doubao-seed-evolving",
    "deepseek-v4.1-flash",
    "deepseek-v4-1-flash-economy-261017",
  ]) {
    assert.ok(ids.has(current), `current model "${current}" must be advertised`);
  }
  // Additive policy: rows for models the Plan API still serves stay in the catalog
  // so they resolve real windows instead of the 128K fallback.
  for (const stillServed of ["kimi-k2.7-code", "deepseek-v4-pro", "doubao-seed-2.0-mini"]) {
    assert.ok(ids.has(stillServed), `"${stillServed}" is still served and must keep its row`);
  }
});

test("volcengine agent-plan: the first row is the one the key validator chat-probes", () => {
  // validateProviderApiKey probes `models[0]` on the chat endpoint. If that row is a
  // model the plan edition rejects (404 UnsupportedModel), every valid key reads as
  // "Invalid API key" in the dashboard and can never be added through the UI.
  assert.equal(
    VOLCENGINE_AGENT_PLAN_MODELS[0]?.id,
    "doubao-seed-2.1-turbo",
    "models[0] must be a model the Agent Plan serves (2026-12-04 live probe)"
  );
});

test("volcengine agent-plan: models this plan edition rejects are not advertised", () => {
  // The Agent Plan API answers 404 UnsupportedModel ("does not support the agent plan
  // feature") for these on every edition probed so far (2026-12-04). Advertising them
  // sends routed traffic into a hard 404.
  const ids = new Set(VOLCENGINE_AGENT_PLAN_MODELS.map((m) => m.id));
  for (const rejected of ["doubao-seed-2.0-lite", "minimax-m3", "deepseek-v4-flash"]) {
    assert.equal(ids.has(rejected), false, `"${rejected}" is not served by the Agent Plan`);
  }
});

test("volcengine agent-plan: every advertised model declares a context window", () => {
  for (const model of VOLCENGINE_AGENT_PLAN_MODELS) {
    assert.equal(
      typeof model.contextLength,
      "number",
      `"${model.id}" must declare contextLength — otherwise the request gate falls back to 128K`
    );
  }
});

test("volcengine agent-plan: vision flags match live upstream behavior (2026-12-04 probe)", () => {
  // Probed with a "4 7 2" test image. Models that answer the digits read the image
  // natively; models that answer "Model only support text input" (400) or claim they
  // cannot see images are text-only. A wrong flag either routes images into a hard 400
  // or pays for a Vision Bridge round-trip that is not needed.
  const withVision = [
    "doubao-seed-2.1-turbo",
    "doubao-seed-2.1-pro",
    "doubao-seed-2.1-lite",
    "doubao-seed-2.0-mini",
    "doubao-seed-evolving",
    "kimi-k2.7-code",
    "kimi-k2.8-preview",
    "kimi-k3",
    "kimi-k3.1",
    "deepseek-v4.1-flash",
    "deepseek-v4-1-flash-economy-261017",
    "glm-5.3-flash",
    "glm-5.3-flashx",
    "glm-5.3-flash-lite",
  ];
  for (const id of withVision) {
    const entry = VOLCENGINE_AGENT_PLAN_MODELS.find((m) => m.id === id);
    assert.ok(entry, `${id} entry must exist`);
    assert.equal(entry.supportsVision, true, `${id} reads images natively — flag it`);
  }

  const textOnly = ["glm-5.2", "glm-5.3", "deepseek-v4-pro"];
  for (const id of textOnly) {
    const entry = VOLCENGINE_AGENT_PLAN_MODELS.find((m) => m.id === id);
    assert.ok(entry, `${id} entry must exist`);
    assert.notEqual(entry.supportsVision, true, `${id} rejects images — never advertise vision`);
  }
});

test("volcengine agent-plan: DeepSeek V4.1 entries carry a 1M window", () => {
  for (const id of ["deepseek-v4.1-flash", "deepseek-v4-1-flash-economy-261017"]) {
    const entry = VOLCENGINE_AGENT_PLAN_MODELS.find((m) => m.id === id);
    assert.ok(entry, `${id} entry must exist`);
    assert.equal(entry.contextLength, 1048576, `${id} must advertise 1M context`);
  }
});

