import test from "node:test";
import assert from "node:assert/strict";

import {
  DTMASS_SYSTEMONE_URL,
  TYPESAFE_SYSTEMONE_URL,
  isSystemOneBuiltinPrefix,
  resolveSystemOneTarget,
} from "../../open-sse/config/systemOneRegistry.ts";
import { handleSystemOneProxy } from "../../open-sse/handlers/systemOne.ts";

test("dtmass/lingdt-decision-* routes to AntDigital MaaS System One", () => {
  const target = resolveSystemOneTarget("dtmass/lingdt-decision-1.1-4b");
  assert.equal(target?.backend, "dtmass");
  assert.equal(target?.provider, "dtmass");
  assert.equal(target?.upstreamModel, "lingdt-decision-1.1-4b");
  assert.equal(target?.upstreamUrl, DTMASS_SYSTEMONE_URL);
});

test("bare lingdt-decision-* aliases route to AntDigital MaaS System One", () => {
  for (const id of [
    "lingdt-decision-1.0",
    "lingdt-decision-1.1-27b",
    "lingdt-decision-vl-1.0-4b",
    "lingdt-decision-fast-1.0",
  ]) {
    const target = resolveSystemOneTarget(id);
    assert.equal(target?.backend, "dtmass", id);
    assert.equal(target?.provider, "dtmass", id);
    assert.equal(target?.upstreamModel, id, id);
    assert.equal(target?.upstreamUrl, DTMASS_SYSTEMONE_URL, id);
  }
});

test("dtmass/jev-* uses the dtmass backend while bare jev-* stays TypeSafe", () => {
  const dtmassJev = resolveSystemOneTarget("dtmass/jev-1.14");
  assert.equal(dtmassJev?.backend, "dtmass");
  assert.equal(dtmassJev?.upstreamModel, "jev-1.14");
  assert.equal(dtmassJev?.upstreamUrl, DTMASS_SYSTEMONE_URL);

  const typesafeJev = resolveSystemOneTarget("jev-1.14");
  assert.equal(typesafeJev?.backend, "typesafe");
  assert.equal(typesafeJev?.upstreamUrl, TYPESAFE_SYSTEMONE_URL);
});

test("invalid dtmass decision model ids are rejected", () => {
  assert.equal(resolveSystemOneTarget("dtmass/../secret"), null);
  assert.equal(resolveSystemOneTarget("dtmass/"), null);
  assert.equal(resolveSystemOneTarget("dtmass/lingdt decision"), null);
  assert.equal(resolveSystemOneTarget("lingdt-decision-../x"), null);
});

test("dtmass is a builtin System One prefix", () => {
  assert.equal(isSystemOneBuiltinPrefix("dtmass"), true);
});

test("dtmass system one proxy rewrites the model and forwards AntDigital credentials", async () => {
  let captured: { url: string; init: RequestInit } | null = null;
  const upstream = {
    model: "lingdt-decision-1.1-4b",
    answers: {
      department: {
        type: "choice",
        choice: "billing",
        probabilities: { billing: 0.91, shipping: 0.09 },
        confidence: 0.91,
      },
    },
    usage: { input_tokens: 42, output_tokens: 0 },
    errorCode: 0,
  };
  const response = await handleSystemOneProxy({
    path: "/v1/systemone",
    target: resolveSystemOneTarget("dtmass/lingdt-decision-1.1-4b")!,
    body: {
      model: "dtmass/lingdt-decision-1.1-4b",
      state: "订单重复扣款",
      questions: { department: { type: "choice" } },
    },
    credentials: { apiKey: "dt-test-key", connectionId: "dtmass-conn" },
    fetchImpl: async (url, init) => {
      captured = { url: String(url), init: init! };
      return new Response(JSON.stringify(upstream), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  assert.equal(response.status, 200);
  assert.equal(captured!.url, DTMASS_SYSTEMONE_URL);
  const headers = captured!.init.headers as Record<string, string>;
  assert.equal(headers.Authorization, "Bearer dt-test-key");
  const sentBody = JSON.parse(String(captured!.init.body));
  assert.equal(sentBody.model, "lingdt-decision-1.1-4b");
  assert.equal(sentBody.state, "订单重复扣款");
  assert.deepEqual(sentBody.questions, { department: { type: "choice" } });
  const echoed = (await response.json()) as typeof upstream;
  assert.deepEqual(echoed.answers, upstream.answers);
});
