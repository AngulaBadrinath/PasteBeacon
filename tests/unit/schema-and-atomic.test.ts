import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import { pastes } from "@/db/schema";
import {
  ATOMIC_CONSUME_VIEW_SQL_COMMENT,
  buildAtomicViewDecrementExpression,
  buildPasteAvailabilityPredicate,
} from "@/services/paste";

describe("P0 pastes schema and atomic consumption preparation", () => {
  it("defines required P0 columns, partial expiry index, and check constraints", () => {
    const config = getTableConfig(pastes);

    expect(config.name).toBe("pastes");
    const columnNames = config.columns.map((column) => column.name);
    expect(columnNames).toEqual([
      "id",
      "content",
      "ttl_seconds",
      "max_views",
      "remaining_views",
      "expires_at",
      "created_at",
      "updated_at",
    ]);

    const checkNames = config.checks.map((check) => check.name);
    expect(checkNames).toContain("pastes_content_non_blank");
    expect(checkNames).toContain("pastes_ttl_positive");
    expect(checkNames).toContain("pastes_max_views_positive");
    expect(checkNames).toContain("pastes_remaining_views_non_negative");

    const indexNames = config.indexes.map((idx) => idx.config.name);
    expect(indexNames).toContain("idx_pastes_expires_at");
  });

  it("builds SQL predicate and decrement expressions for atomic view enforcement", () => {
    const predicate = buildPasteAvailabilityPredicate(
      "sample-id",
      new Date("2026-01-01T00:00:00.000Z"),
    );
    const decrement = buildAtomicViewDecrementExpression();

    expect(predicate).toBeDefined();
    expect(decrement).toBeDefined();
    expect(ATOMIC_CONSUME_VIEW_SQL_COMMENT).toContain("UPDATE pastes");
    expect(ATOMIC_CONSUME_VIEW_SQL_COMMENT).toContain("remaining_views > 0");
  });
});
