import { describe, expect, it, vi } from "vitest";
import {
  generatePasteId,
  isUniqueViolationError,
  isValidPasteIdFormat,
} from "@/lib/id";
import { createPaste } from "@/services/paste";

describe("secure paste ID generation", () => {
  it("generates 128-bit URL-safe base64url identifiers without padding", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 1_000; i += 1) {
      const id = generatePasteId();
      expect(id.length).toBe(22);
      expect(id).toMatch(/^[A-Za-z0-9_-]{22}$/);
      expect(isValidPasteIdFormat(id)).toBe(true);
      seen.add(id);
    }
    expect(seen.size).toBe(1_000);
  });

  it("rejects byte lengths below 128 bits", () => {
    expect(() => generatePasteId(8)).toThrow(/16 random bytes/);
  });

  it("validates URL-safe ID format and rejects traversal/SQLi characters", () => {
    expect(isValidPasteIdFormat("abc123DEF_456-7890")).toBe(true);
    expect(isValidPasteIdFormat("short")).toBe(false);
    expect(isValidPasteIdFormat("../etc/passwd")).toBe(false);
    expect(isValidPasteIdFormat("' OR 1=1 --")).toBe(false);
  });

  it("detects PostgreSQL unique violation error code 23505", () => {
    expect(isUniqueViolationError({ code: "23505" })).toBe(true);
    expect(isUniqueViolationError({ cause: { code: "23505" } })).toBe(true);
    expect(isUniqueViolationError({ code: "42P01" })).toBe(false);
    expect(isUniqueViolationError(null)).toBe(false);
  });

  it("retries automatically on database primary-key collision", async () => {
    const ids = ["colliding_id_123456", "unique_id_1234567890"];
    let index = 0;
    const insertPaste = vi
      .fn()
      .mockRejectedValueOnce({ code: "23505" })
      .mockResolvedValueOnce(undefined);

    const result = await createPaste(
      { content: "hello" },
      new Date("2026-11-27T00:00:00.000Z"),
      {
        insertPaste,
        consumeView: vi.fn(),
        findAvailable: vi.fn(),
        generateId: () => ids[index++] ?? "fallback_id_12345678",
        getActualNow: () => new Date("2026-11-27T00:00:00.000Z"),
      },
    );

    expect(insertPaste).toHaveBeenCalledTimes(2);
    expect(result.id).toBe("unique_id_1234567890");
  });
});
