import test from "node:test";
import assert from "node:assert/strict";
import en from "../../src/i18n/messages/en.json" with { type: "json" };
import zhCN from "../../src/i18n/messages/zh-CN.json" with { type: "json" };

type MessageBundle = { quotaShare: Record<string, unknown> };
const enBundle = en as MessageBundle;
const zhCNBundle = zhCN as MessageBundle;

const KEYS = ["conceptKeyHowTitle","conceptKeyHowDesc","conceptExclusiveTitle","conceptExclusiveDesc"];
test("explanatory card i18n keys exist + parity", () => {
  for (const k of KEYS) {
    assert.equal(typeof enBundle.quotaShare[k], "string", `en missing ${k}`);
    assert.equal(typeof zhCNBundle.quotaShare[k], "string", `zh-CN missing ${k}`);
  }
});
