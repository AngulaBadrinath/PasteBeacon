import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { neonMock, drizzleMock } = vi.hoisted(() => {
  const sqlFn = vi.fn();
  return {
    neonMock: vi.fn(() => sqlFn),
    drizzleMock: vi.fn(() => ({ select: vi.fn() })),
  };
});

vi.mock("@neondatabase/serverless", () => ({
  neon: neonMock,
}));

vi.mock("drizzle-orm/neon-http", () => ({
  drizzle: drizzleMock,
}));

import { getDb, hasConfiguredDatabase, pingDatabase } from "@/db/client";

describe("database client & connectivity helper", () => {
  const originalDbUrl = process.env.DATABASE_URL;

  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.DATABASE_URL;
    delete (globalThis as { window?: unknown }).window;
  });

  afterEach(() => {
    if (originalDbUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDbUrl;
    }
    delete (globalThis as { window?: unknown }).window;
  });

  it("reports hasConfiguredDatabase() as false and pingDatabase() as false when DATABASE_URL is missing", async () => {
    expect(hasConfiguredDatabase()).toBe(false);
    await expect(pingDatabase(100)).resolves.toBe(false);
    expect(neonMock).not.toHaveBeenCalled();
  });

  it("returns true when PostgreSQL responds to SELECT 1", async () => {
    process.env.DATABASE_URL =
      "postgresql://user:pass@ep-demo.neon.tech/neondb?sslmode=require";
    const sqlInstance = vi.fn().mockResolvedValueOnce([{ ok: 1 }]);
    neonMock.mockReturnValueOnce(sqlInstance);

    expect(hasConfiguredDatabase()).toBe(true);
    await expect(pingDatabase(500)).resolves.toBe(true);
    expect(sqlInstance).toHaveBeenCalledTimes(1);
  });

  it("returns false cleanly when PostgreSQL query rejects", async () => {
    process.env.DATABASE_URL =
      "postgresql://user:pass@ep-demo.neon.tech/neondb?sslmode=require";
    const sqlInstance = vi
      .fn()
      .mockRejectedValueOnce(new Error("ECONNREFUSED secret_host"));
    neonMock.mockReturnValueOnce(sqlInstance);

    await expect(pingDatabase(500)).resolves.toBe(false);
  });

  it("refuses to initialize database client in a browser context", () => {
    process.env.DATABASE_URL =
      "postgresql://user:pass@ep-demo.neon.tech/neondb?sslmode=require";
    (globalThis as { window?: unknown }).window = {};

    expect(() => getDb()).toThrow(/browser/i);
  });
});
