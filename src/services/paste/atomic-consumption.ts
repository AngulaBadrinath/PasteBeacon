import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import { pastes, type PasteRow } from "@/db";

/**
 * Prepared data-access contract for Prompt 03 atomic view consumption.
 *
 * Invariant (`ADR-0004`, `OQ-001`):
 * - Only successful `GET /api/pastes/:id` requests decrement `remaining_views`.
 * - `GET /p/:id` performs a non-consuming availability check.
 * - Availability requires:
 *     (expires_at IS NULL OR expires_at > requestTime)
 *     AND
 *     (remaining_views IS NULL OR remaining_views > 0)
 * - View decrement and content retrieval execute in a single atomic SQL
 *   `UPDATE ... WHERE ... RETURNING` statement—never read-modify-write.
 */
export const ATOMIC_CONSUME_VIEW_SQL_COMMENT =
  "UPDATE pastes SET remaining_views = CASE WHEN remaining_views IS NOT NULL THEN remaining_views - 1 ELSE NULL END WHERE id = $1 AND (expires_at IS NULL OR expires_at > $2) AND (remaining_views IS NULL OR remaining_views > 0) RETURNING *";

export function buildPasteAvailabilityPredicate(pasteId: string, now: Date) {
  return and(
    eq(pastes.id, pasteId),
    or(isNull(pastes.expiresAt), gt(pastes.expiresAt, now)),
    or(isNull(pastes.remainingViews), gt(pastes.remainingViews, 0)),
  );
}

export function buildAtomicViewDecrementExpression() {
  return sql<number | null>`CASE WHEN ${pastes.remainingViews} IS NOT NULL THEN ${pastes.remainingViews} - 1 ELSE NULL END`;
}

export type AtomicPasteRecord = Pick<
  PasteRow,
  "id" | "content" | "remainingViews" | "expiresAt"
>;
