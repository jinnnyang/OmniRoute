import type { RegistryEntry, RegistryModel } from "../../../shared.ts";

/**
 * Volcano Ark Agent Plan models (fork calibration, carried over from the retired
 * fork-only `volcengine-agent` provider; measured 2026-12-04/05).
 *
 * The Agent Plan subscription (console.volcengine.com/ark/subscription/agent-plan)
 * is served by the Plan API endpoint — `/api/plan/v3` — which differs from both the
 * standard pay-per-use API (`/api/v3`) and the Coding Plan API (`/api/coding/v3`).
 * The Plan API has NO `/models` listing endpoint (returns 404); key validation falls
 * back to a chat probe against the first model.
 *
 * The Plan API also accepts unversioned family IDs, so the older date-suffixed IDs
 * (e.g. `doubao-seed-2-0-lite-260215`, `glm-5-2-260617`) were replaced by the
 * current unversioned aliases; retired entries (minimax-m2.7, kimi-k2.6,
 * glm-5-2-260617) were dropped. `supportsVision` follows the measured matrix
 * (3.8.64/3.8.65): glm-5.2 / glm-5.3 / deepseek-v4-pro are text-only.
 */
export const VOLCENGINE_AGENT_PLAN_MODELS: RegistryModel[] = [
  // Ordered by live probe (2026-12-04, Agent Plan, account chendong.zhu), not by name:
  // the validator chat-probes `models[0]`, so the first entry must be a model this
  // plan edition actually serves.
  {
    id: "doubao-seed-2.1-turbo",
    name: "Doubao Seed 2.1 Turbo (Agent Plan)",
    aliases: ["doubao-seed-2.1-turbo"],
    contextLength: 262144,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "doubao-seed-2.1-pro",
    name: "Doubao Seed 2.1 Pro (Agent Plan)",
    contextLength: 262144,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "doubao-seed-2.1-lite",
    name: "Doubao Seed 2.1 Lite (Agent Plan)",
    contextLength: 262144,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "doubao-seed-2.0-mini",
    name: "Doubao Seed 2.0 Mini (Agent Plan)",
    contextLength: 262144,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "doubao-seed-evolving",
    name: "Doubao Seed Evolving (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "kimi-k2.7-code",
    name: "Kimi K2.7 Code (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "kimi-k2.8-preview",
    name: "Kimi K2.8 Preview (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "kimi-k3",
    name: "Kimi K3 (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "kimi-k3.1",
    name: "Kimi K3.1 (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "deepseek-v4.1-flash",
    name: "DeepSeek V4.1 Flash (Agent Plan)",
    aliases: ["deepseek-v4-1-flash"],
    contextLength: 1048576,
    toolCalling: true,
    // Live-verified 2026-12-04 on /api/plan/v3: the model reads a test image and
    // answers "472" — native vision, no bridge needed.
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "deepseek-v4-1-flash-economy-261017",
    name: "DeepSeek V4.1 Flash Economy (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    // Same upstream family as deepseek-v4.1-flash — live-verified native vision.
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    supportsReasoning: true,
  },
  {
    id: "glm-5.2",
    name: "GLM 5.2 (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    supportsReasoning: true,
  },
  {
    id: "glm-5.3",
    name: "GLM 5.3 (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    // Live-verified on the sibling coding-plan endpoint (2026-08-31): upstream
    // rejects images — keep the explicit false so name heuristics never
    // advertise vision for it.
    supportsVision: false,
    supportsReasoning: true,
  },
  {
    id: "glm-5.3-flash",
    name: "GLM 5.3 Flash (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "glm-5.3-flashx",
    name: "GLM 5.3 FlashX (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
  {
    id: "glm-5.3-flash-lite",
    name: "GLM 5.3 Flash Lite (Agent Plan)",
    contextLength: 1048576,
    toolCalling: true,
    supportsVision: true,
    supportsReasoning: true,
  },
];

export const volcengine_agent_planProvider: RegistryEntry = {
  id: "volcengine-agent-plan",
  alias: "veap",
  format: "openai",
  executor: "default",
  baseUrl: "https://ark.cn-beijing.volces.com/api/plan/v3/chat/completions",
  authType: "apikey",
  authHeader: "bearer",
  // The Plan API answers `GET /api/plan/v3/models` with 401 "Required authenticated
  // query context is missing", which the shared validator reads as a bad key and
  // never falls through to its chat probe. Point the validation probe at the chat
  // path instead (404 on GET), so validation lands on a real chat request.
  testKeyModelsUrl: "https://ark.cn-beijing.volces.com/api/plan/v3/chat/completions",
  models: VOLCENGINE_AGENT_PLAN_MODELS,
};
