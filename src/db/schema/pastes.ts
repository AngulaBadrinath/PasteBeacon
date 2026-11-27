import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * Core P0 pastes table.
 * Enforces non-blank content, positive TTL/max_views when set,
 * and non-negative remaining_views at the storage layer.
 */
export const pastes = pgTable(
  "pastes",
  {
    id: text("id").primaryKey(),
    content: text("content").notNull(),
    ttlSeconds: integer("ttl_seconds"),
    maxViews: integer("max_views"),
    remainingViews: integer("remaining_views"),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_pastes_expires_at")
      .on(table.expiresAt)
      .where(sql`${table.expiresAt} IS NOT NULL`),
    check(
      "pastes_content_non_blank",
      sql`char_length(btrim(${table.content})) > 0`,
    ),
    check(
      "pastes_ttl_positive",
      sql`${table.ttlSeconds} IS NULL OR ${table.ttlSeconds} >= 1`,
    ),
    check(
      "pastes_max_views_positive",
      sql`${table.maxViews} IS NULL OR ${table.maxViews} >= 1`,
    ),
    check(
      "pastes_remaining_views_non_negative",
      sql`${table.remainingViews} IS NULL OR ${table.remainingViews} >= 0`,
    ),
  ],
);

export type PasteRow = typeof pastes.$inferSelect;
export type NewPasteRow = typeof pastes.$inferInsert;
