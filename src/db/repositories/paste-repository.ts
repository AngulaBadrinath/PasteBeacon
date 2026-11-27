import { sql } from "drizzle-orm";
import { ensureSchemaReady, getDb, pastes } from "@/db";
import {
  buildAtomicViewDecrementExpression,
  buildPasteAvailabilityPredicate,
  type AtomicPasteRecord,
} from "@/services/paste/atomic-consumption";

export interface InsertPasteParams {
  id: string;
  content: string;
  ttlSeconds: number | null;
  maxViews: number | null;
  remainingViews: number | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export async function insertPasteRecord(
  params: InsertPasteParams,
): Promise<void> {
  await ensureSchemaReady();
  const db = getDb();

  await db.insert(pastes).values({
    id: params.id,
    content: params.content,
    ttlSeconds: params.ttlSeconds,
    maxViews: params.maxViews,
    remainingViews: params.remainingViews,
    expiresAt: params.expiresAt,
    createdAt: params.createdAt,
    updatedAt: params.updatedAt,
  });
}

/**
 * Atomically checks availability and consumes exactly 1 view (if limited)
 * in a single PostgreSQL `UPDATE ... WHERE ... RETURNING` statement.
 */
export async function consumePasteViewAtomically(
  pasteId: string,
  effectiveNow: Date,
): Promise<AtomicPasteRecord | null> {
  await ensureSchemaReady();
  const db = getDb();

  const updated = await db
    .update(pastes)
    .set({
      remainingViews: buildAtomicViewDecrementExpression(),
      updatedAt: sql`now()`,
    })
    .where(buildPasteAvailabilityPredicate(pasteId, effectiveNow))
    .returning({
      id: pastes.id,
      content: pastes.content,
      remainingViews: pastes.remainingViews,
      expiresAt: pastes.expiresAt,
    });

  return updated[0] ?? null;
}

/**
 * Checks availability and fetches paste content WITHOUT consuming a view (`OQ-001`).
 */
export async function findAvailablePasteWithoutConsuming(
  pasteId: string,
  effectiveNow: Date,
): Promise<AtomicPasteRecord | null> {
  await ensureSchemaReady();
  const db = getDb();

  const rows = await db
    .select({
      id: pastes.id,
      content: pastes.content,
      remainingViews: pastes.remainingViews,
      expiresAt: pastes.expiresAt,
    })
    .from(pastes)
    .where(buildPasteAvailabilityPredicate(pasteId, effectiveNow))
    .limit(1);

  return rows[0] ?? null;
}
