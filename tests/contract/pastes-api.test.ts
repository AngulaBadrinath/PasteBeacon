import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
  insertPasteMock,
  consumeViewMock,
  findAvailableMock,
} = vi.hoisted(() => ({
  insertPasteMock: vi.fn(),
  consumeViewMock: vi.fn(),
  findAvailableMock: vi.fn(),
}));

vi.mock("@/db/repositories/paste-repository", () => ({
  insertPasteRecord: insertPasteMock,
  consumePasteViewAtomically: consumeViewMock,
  findAvailablePasteWithoutConsuming: findAvailableMock,
}));

import { POST } from "@/app/api/pastes/route";
import { GET } from "@/app/api/pastes/[id]/route";

describe("API contract: POST /api/pastes and GET /api/pastes/:id", () => {
  const originalTestMode = process.env.TEST_MODE;
  const originalAppUrl = process.env.NEXT_PUBLIC_APP_URL;

  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.TEST_MODE;
    delete process.env.NEXT_PUBLIC_APP_URL;
  });

  afterEach(() => {
    if (originalTestMode === undefined) delete process.env.TEST_MODE;
    else process.env.TEST_MODE = originalTestMode;
    if (originalAppUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
    else process.env.NEXT_PUBLIC_APP_URL = originalAppUrl;
  });

  it("POST creates a paste with optional constraints and returns 201 JSON + share URL", async () => {
    insertPasteMock.mockResolvedValueOnce(undefined);

    const req = new Request("https://pastebeacon.example.com/api/pastes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: "  Hello PasteBeacon\n",
        ttl_seconds: 60,
        max_views: 5,
      }),
    });

    const res = await POST(req);
    const body = (await res.json()) as { id: string; url: string };

    expect(res.status).toBe(201);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(body.id).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(body.url).toBe(`https://pastebeacon.example.com/p/${body.id}`);
    expect(insertPasteMock).toHaveBeenCalledWith(
      expect.objectContaining({
        content: "  Hello PasteBeacon\n",
        ttlSeconds: 60,
        maxViews: 5,
        remainingViews: 5,
      }),
    );
  });

  it("POST rejects unsupported content-type, invalid JSON, and invalid fields with 4xx JSON", async () => {
    const textReq = new Request("https://example.com/api/pastes", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: "hello",
    });
    expect((await POST(textReq)).status).toBe(415);

    const badJsonReq = new Request("https://example.com/api/pastes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad",
    });
    const badJsonRes = await POST(badJsonReq);
    expect(badJsonRes.status).toBe(400);
    expect(badJsonRes.headers.get("content-type")).toContain("application/json");

    const invalidInputs = [
      {},
      { content: "" },
      { content: "   \t\n" },
      { content: 42 },
      { content: "ok", ttl_seconds: 0 },
      { content: "ok", ttl_seconds: 1.5 },
      { content: "ok", ttl_seconds: -10 },
      { content: "ok", ttl_seconds: null },
      { content: "ok", max_views: 0 },
      { content: "ok", max_views: 2.5 },
      { content: "ok", max_views: null },
    ];

    for (const payload of invalidInputs) {
      const res = await POST(
        new Request("https://example.com/api/pastes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }),
      );
      expect(res.status).toBe(400);
      expect(res.headers.get("content-type")).toContain("application/json");
    }
  });

  it("POST returns 503 JSON without leaking DB credentials on persistence outage", async () => {
    insertPasteMock.mockRejectedValueOnce(
      new Error("postgresql://secret:pw@neon.tech/db connection failed"),
    );

    const res = await POST(
      new Request("https://example.com/api/pastes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "hello" }),
      }),
    );

    const body = await res.json();
    expect(res.status).toBe(503);
    expect(JSON.stringify(body)).not.toContain("secret");
  });

  it("GET /api/pastes/:id returns 200 JSON for available paste and 404 JSON when unavailable", async () => {
    const validId = "abcdefghijklmnop123456";
    consumeViewMock.mockResolvedValueOnce({
      id: validId,
      content: "hello",
      remainingViews: 0,
      expiresAt: null,
    });

    const okRes = await GET(
      new Request(`https://example.com/api/pastes/${validId}`),
      { params: Promise.resolve({ id: validId }) },
    );
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("content-type")).toContain("application/json");
    expect(okRes.headers.get("cache-control")).toContain("no-store");
    expect(await okRes.json()).toEqual({
      content: "hello",
      remaining_views: 0,
      expires_at: null,
    });

    consumeViewMock.mockResolvedValueOnce(null);
    const missRes = await GET(
      new Request(`https://example.com/api/pastes/${validId}`),
      { params: Promise.resolve({ id: validId }) },
    );
    expect(missRes.status).toBe(404);
    expect(missRes.headers.get("content-type")).toContain("application/json");
  });

  it("GET /api/pastes/:id honors x-test-now-ms only when TEST_MODE=1 and returns 503 on DB failure", async () => {
    const validId = "abcdefghijklmnop123456";
    process.env.TEST_MODE = "1";
    consumeViewMock.mockResolvedValueOnce(null);

    await GET(
      new Request(`https://example.com/api/pastes/${validId}`, {
        headers: { "x-test-now-ms": "1767225660000" },
      }),
      { params: Promise.resolve({ id: validId }) },
    );

    expect(consumeViewMock).toHaveBeenCalledWith(
      validId,
      new Date(1_767_225_660_000),
    );

    consumeViewMock.mockRejectedValueOnce(new Error("db timeout"));
    const errRes = await GET(
      new Request(`https://example.com/api/pastes/${validId}`),
      { params: Promise.resolve({ id: validId }) },
    );
    expect(errRes.status).toBe(503);
    expect(errRes.headers.get("content-type")).toContain("application/json");
  });
});
