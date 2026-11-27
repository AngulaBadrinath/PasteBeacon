import { describe, expect, it, vi } from "vitest";
import { getTableConfig } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/neon-http";
import { pastes } from "@/db/schema";
import {
  ATOMIC_CONSUME_VIEW_SQL_COMMENT,
  buildAtomicViewDecrementExpression,
  buildPasteAvailabilityPredicate,
  createPaste,
  getPasteForApi,
  getPasteForHtmlView,
} from "@/services/paste";

describe("paste service & SQL predicate invariants", () => {
  it("keeps created_at as actual clock time even when expiry clock is simulated", async () => {
    const insertPaste = vi.fn().mockResolvedValueOnce(undefined);
    const simulatedExpiryNow = new Date("2030-01-01T00:00:00.000Z");
    const actualNow = new Date("2026-11-27T05:00:00.000Z");

    const created = await createPaste(
      { content: "  hello  ", ttl_seconds: 120, max_views: 3 },
      simulatedExpiryNow,
      {
        insertPaste,
        consumeView: vi.fn(),
        findAvailable: vi.fn(),
        generateId: () => "id_1234567890abcdef",
        getActualNow: () => actualNow,
      },
    );

    expect(created.id).toBe("id_1234567890abcdef");
    expect(created.expiresAt?.toISOString()).toBe("2030-01-01T00:02:00.000Z");
    expect(insertPaste).toHaveBeenCalledWith({
      id: "id_1234567890abcdef",
      content: "  hello  ",
      ttlSeconds: 120,
      maxViews: 3,
      remainingViews: 3,
      expiresAt: new Date("2030-01-01T00:02:00.000Z"),
      createdAt: actualNow,
      updatedAt: actualNow,
    });
  });

  it("consumes view for API fetch and returns ISO-8601 / null metadata", async () => {
    const consumeView = vi.fn().mockResolvedValueOnce({
      id: "id_1234567890abcdef",
      content: "snippet",
      remainingViews: 0,
      expiresAt: new Date("2026-12-01T00:00:00.000Z"),
    });
    const findAvailable = vi.fn();

    const result = await getPasteForApi(
      "id_1234567890abcdef",
      new Date("2026-11-27T00:00:00.000Z"),
      {
        insertPaste: vi.fn(),
        consumeView,
        findAvailable,
        generateId: vi.fn(),
        getActualNow: vi.fn(),
      },
    );

    expect(consumeView).toHaveBeenCalledTimes(1);
    expect(findAvailable).not.toHaveBeenCalled();
    expect(result).toEqual({
      content: "snippet",
      remaining_views: 0,
      expires_at: "2026-12-01T00:00:00.000Z",
    });
  });

  it("does NOT consume API views during HTML view retrieval", async () => {
    const consumeView = vi.fn();
    const findAvailable = vi.fn().mockResolvedValueOnce({
      id: "id_1234567890abcdef",
      content: "html safe",
      remainingViews: 1,
      expiresAt: null,
    });

    const result = await getPasteForHtmlView(
      "id_1234567890abcdef",
      new Date("2026-11-27T00:00:00.000Z"),
      {
        insertPaste: vi.fn(),
        consumeView,
        findAvailable,
        generateId: vi.fn(),
        getActualNow: vi.fn(),
      },
    );

    expect(findAvailable).toHaveBeenCalledTimes(1);
    expect(consumeView).not.toHaveBeenCalled();
    expect(result?.remainingViews).toBe(1);
  });

  it("compiles Drizzle atomic UPDATE SQL with explicitly parenthesized availability conditions", () => {
    const db = drizzle.mock();
    const now = new Date("2026-11-27T00:00:00.000Z");

    const query = db
      .update(pastes)
      .set({
        remainingViews: buildAtomicViewDecrementExpression(),
      })
      .where(buildPasteAvailabilityPredicate("sample_id_12345678", now))
      .returning({
        content: pastes.content,
        remainingViews: pastes.remainingViews,
        expiresAt: pastes.expiresAt,
      })
      .toSQL();

    expect(query.sql).toContain(
      '("pastes"."id" = $1 and ("pastes"."expires_at" is null or "pastes"."expires_at" > $2) and ("pastes"."remaining_views" is null or "pastes"."remaining_views" > $3))',
    );
    expect(ATOMIC_CONSUME_VIEW_SQL_COMMENT).toContain("UPDATE pastes");
    expect(getTableConfig(pastes).name).toBe("pastes");
  });
});
