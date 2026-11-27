import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  consumeViewMock,
  findAvailableMock,
  notFoundMock,
  headersMock,
} = vi.hoisted(() => ({
  consumeViewMock: vi.fn(),
  findAvailableMock: vi.fn(),
  notFoundMock: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
  headersMock: vi.fn(async () => new Headers()),
}));

vi.mock("@/db/repositories/paste-repository", () => ({
  insertPasteRecord: vi.fn(),
  consumePasteViewAtomically: consumeViewMock,
  findAvailablePasteWithoutConsuming: findAvailableMock,
}));

vi.mock("next/navigation", () => ({
  notFound: notFoundMock,
}));

vi.mock("next/headers", () => ({
  headers: headersMock,
}));

import { PasteViewer } from "@/features/pastes/components/paste-viewer";
import PastePage from "@/app/p/[id]/page";

describe("HTML paste viewer safety & non-consuming behavior", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("escapes HTML special characters, preserves whitespace/newlines/Unicode, and prevents script execution", () => {
    const xssAndUnicode =
      '  <script>alert("xss")</script>\n\t<img src=x onerror=\'alert(1)\'> & "quotes" 🚀  ';

    const html = renderToStaticMarkup(
      createElement(PasteViewer, {
        id: "safe_id_1234567890ab",
        content: xssAndUnicode,
        remainingViews: 1,
        expiresAt: null,
      }),
    );

    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img ");
    expect(html).toContain("&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;");
    expect(html).toContain("&lt;img src=x onerror=&#x27;alert(1)&#x27;&gt;");
    expect(html).toContain("&amp;");
    expect(html).toContain("🚀");
    expect(html).toContain("<pre");
    expect(html).toContain("<code");
  });

  it("does NOT consume API views when rendering GET /p/:id even with remainingViews = 1", async () => {
    findAvailableMock.mockResolvedValueOnce({
      id: "view_id_1234567890ab",
      content: "hello",
      remainingViews: 1,
      expiresAt: null,
    });

    const element = await PastePage({
      params: Promise.resolve({ id: "view_id_1234567890ab" }),
    });

    expect(element).toBeTruthy();
    expect(findAvailableMock).toHaveBeenCalledTimes(1);
    expect(consumeViewMock).not.toHaveBeenCalled();
  });

  it("triggers 404 notFound() when paste is missing, expired, or exhausted", async () => {
    findAvailableMock.mockResolvedValueOnce(null);

    await expect(
      PastePage({ params: Promise.resolve({ id: "missing_id_12345678" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFoundMock).toHaveBeenCalledTimes(1);
  });
});
