import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "@/i18n/messages/zh-CN.json";
import RequestLogTokens from "@/shared/components/RequestLogTokens";
vi.unmock("next-intl");
afterEach(cleanup);
it("renders the complete compressed-token tooltip in the active locale", () => {
  render(
    <NextIntlClientProvider locale="zh-CN" timeZone="UTC" messages={messages}>
      <RequestLogTokens log={{ tokens: { in: 100, out: 10, compressed: 20 } }} />
    </NextIntlClientProvider>
  );
  const title = screen.getByText("↓20").getAttribute("title");
  expect(title).toBeTruthy();
  expect(title).toContain("20");
});
it("does not show a compression tooltip for zero compression", () => {
  const { container } = render(
    <NextIntlClientProvider locale="zh-CN" timeZone="UTC" messages={messages}>
      <RequestLogTokens log={{ tokens: { compressed: 0 } }} />
    </NextIntlClientProvider>
  );
  expect(container.textContent).not.toContain("↓");
});
