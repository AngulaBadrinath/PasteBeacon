import { describe, expect, it } from "vitest";
import { validateCreatePastePayload } from "@/lib/validation/paste";

describe("create paste Zod validation", () => {
  it("preserves valid content verbatim including whitespace, tabs, newlines, and Unicode", () => {
    const rawContent = "  \tleading & trailing\nline 2 🚀 日本語  \n";
    const result = validateCreatePastePayload({
      content: rawContent,
      ttl_seconds: 60,
      max_views: 5,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.content).toBe(rawContent);
      expect(result.data.ttl_seconds).toBe(60);
      expect(result.data.max_views).toBe(5);
    }
  });

  it("strips unknown fields without failing or overriding domain properties", () => {
    const result = validateCreatePastePayload({
      content: "valid",
      id: "spoofed-id",
      remaining_views: 999,
      created_at: "2000-01-01T00:00:00.000Z",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ content: "valid" });
    }
  });

  it("rejects missing, empty, whitespace-only, non-string, and null-byte content", () => {
    expect(validateCreatePastePayload({}).success).toBe(false);
    expect(validateCreatePastePayload({ content: "" }).success).toBe(false);
    expect(validateCreatePastePayload({ content: "   \n\t  " }).success).toBe(false);
    expect(validateCreatePastePayload({ content: 12345 }).success).toBe(false);
    expect(validateCreatePastePayload({ content: null }).success).toBe(false);
    expect(validateCreatePastePayload({ content: "hello\u0000world" }).success).toBe(false);
  });

  it("rejects invalid, decimal, negative, string-coerced, or null ttl_seconds and max_views", () => {
    const invalidCases = [
      { content: "ok", ttl_seconds: 0 },
      { content: "ok", ttl_seconds: -5 },
      { content: "ok", ttl_seconds: 1.5 },
      { content: "ok", ttl_seconds: "60" },
      { content: "ok", ttl_seconds: null },
      { content: "ok", max_views: 0 },
      { content: "ok", max_views: -1 },
      { content: "ok", max_views: 2.2 },
      { content: "ok", max_views: "5" },
      { content: "ok", max_views: null },
    ];

    for (const payload of invalidCases) {
      expect(validateCreatePastePayload(payload).success).toBe(false);
    }
  });

  it("rejects non-object JSON payloads", () => {
    expect(validateCreatePastePayload(null).success).toBe(false);
    expect(validateCreatePastePayload([]).success).toBe(false);
    expect(validateCreatePastePayload("hello").success).toBe(false);
  });
});
