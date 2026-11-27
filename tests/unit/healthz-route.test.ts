import { beforeEach, describe, expect, it, vi } from "vitest";

const { pingDatabaseMock } = vi.hoisted(() => ({
  pingDatabaseMock: vi.fn<() => Promise<boolean>>(),
}));

vi.mock("@/db", () => ({
  pingDatabase: pingDatabaseMock,
}));

import { GET } from "@/app/api/healthz/route";

describe("GET /api/healthz", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns HTTP 200 and { ok: true } when PostgreSQL is reachable", async () => {
    pingDatabaseMock.mockResolvedValueOnce(true);

    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(payload).toEqual({ ok: true });
  });

  it("returns HTTP 200 and { ok: false } without error details when PostgreSQL is unavailable", async () => {
    pingDatabaseMock.mockResolvedValueOnce(false);

    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(payload).toEqual({ ok: false });
  });

  it("returns HTTP 200 and { ok: false } when database check throws unexpectedly", async () => {
    pingDatabaseMock.mockRejectedValueOnce(
      new Error("connection error postgresql://user:secret@host/db"),
    );

    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toEqual({ ok: false });
    expect(JSON.stringify(payload)).not.toContain("secret");
  });
});
