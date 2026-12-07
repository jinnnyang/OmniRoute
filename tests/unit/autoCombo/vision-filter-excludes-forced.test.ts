/**
 * Regression: the vision-category candidate filter must exclude registry
 * entries whose catalog OVERSTATES vision support (opencode-go/opencode-zen/
 * tokenrouter backends are text-only and are forced through the vision bridge
 * by isVisionBridgeForcedModel). Otherwise vision pools include models that
 * can never process images, breaking the vision bridge describe/reroute.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { buildAutoCandidateFilter } from "../../../open-sse/services/autoCombo/suffixComposition.ts";

test("vision filter keeps genuinely vision-capable models", () => {
  const filter = buildAutoCandidateFilter("vision");
  assert.ok(filter);
  // A real multimodal model (matches the shared vision-model list, case-insensitively).
  assert.equal(filter({ provider: "minimax", model: "minimax-m3" }), true);
});

test("vision filter rejects models whose catalog entry overstates vision", () => {
  const filter = buildAutoCandidateFilter("vision");
  // The backend is text-only: the bridge claims these models.
  assert.equal(filter({ provider: "opencode-go", model: "deepseek-v4-flash" }), false);
  assert.equal(filter({ provider: "opencode-go", model: "deepseek-v4-pro" }), false);
  assert.equal(filter({ provider: "opencode-zen", model: "deepseek-v4-flash" }), false);
});

test("vision filter excludes bridge-forced models on both branches", () => {
  const filter = buildAutoCandidateFilter("vision");
  assert.ok(filter);
  // Same verdict with and without the resolved vision flag: the pre-resolved
  // branch must agree with the on-demand one.
  const forced = [
    { provider: "opencode-go", model: "deepseek-v4-flash" },
    { provider: "opencode-go", model: "deepseek-v4-pro" },
    { provider: "opencode-zen", model: "deepseek-v4-flash" },
  ];
  for (const candidate of forced) {
    assert.equal(filter(candidate), false);
    assert.equal(filter({ ...candidate, resolvedSupportsVision: true }), false);
  }
  assert.equal(filter({ provider: "minimax", model: "minimax-m3", resolvedSupportsVision: true }), true);
});

test("vision filter rejects models with no confirmed vision support", () => {
  const filter = buildAutoCandidateFilter("vision");
  // Unknown catalog entry -> no confirmed vision -> must be rejected.
  assert.equal(filter({ provider: "acme", model: "acme-text" }), false);
});

test("non-vision categories are unaffected", () => {
  assert.equal(buildAutoCandidateFilter("coding"), null);
});

test("vision filter never lets the name heuristic overturn an explicit resolved false", () => {
  const filter = buildAutoCandidateFilter("vision");
  // Prepared-pool candidates carry resolvedSupportsVision from full capability
  // resolution (which already folds the #4072 name heuristic in). An explicit
  // false — operator override, static spec, synced catalog — must win.
  assert.equal(
    filter({ provider: "acme", model: "acme-ultra-vision", resolvedSupportsVision: false }),
    false
  );
  assert.equal(filter({ provider: "acme", model: "acme-text", resolvedSupportsVision: false }), false);
});

test("resolved-true candidates pass, forced-bridge exclusion applies on the resolved path", () => {
  const filter = buildAutoCandidateFilter("vision");
  assert.equal(filter({ provider: "acme", model: "acme-text", resolvedSupportsVision: true }), true);
  // The old resolved-branch bypassed isVisionBridgeForcedModel — lock it
  // (catalog-overstating entries must not leak into vision pools via the
  // prepared-capability path). deepseek-v4-flash is in the forced set.
  assert.equal(
    filter({ provider: "opencode-go", model: "deepseek-v4-flash", resolvedSupportsVision: true }),
    false
  );
});
