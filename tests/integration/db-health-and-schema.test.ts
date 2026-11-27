import { afterAll, describe, expect, it } from "vitest";
import { ensureSchemaReady, getDb, getSqlClient, pastes, pingDatabase } from "@/db";
import { eq } from "drizzle-orm";

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());

describe.skipIf(!hasDatabaseUrl)(
  "Neon PostgreSQL integration & schema constraints",
  () => {
    const insertedIds: string[] = [];

    afterAll(async () => {
      if (!hasDatabaseUrl || insertedIds.length === 0) return;
      const db = getDb();
      for (const id of insertedIds) {
        await db.delete(pastes).where(eq(pastes.id, id));
      }
    });

    it("pings PostgreSQL and provisions schema idempotently", async () => {
      await expect(pingDatabase()).resolves.toBe(true);
      await expect(Promise.all([ensureSchemaReady(), ensureSchemaReady()])).resolves.toBeDefined();
    }, 15_000);

    it("enforces database CHECK constraints for negative views, non-positive TTL, and blank content", async () => {
      await ensureSchemaReady();
      const sql = getSqlClient();

      await expect(
        sql`INSERT INTO pastes (id, content, remaining_views) VALUES ('test-neg', 'valid', -1)`,
      ).rejects.toThrow();

      await expect(
        sql`INSERT INTO pastes (id, content, ttl_seconds) VALUES ('test-ttl0', 'valid', 0)`,
      ).rejects.toThrow();

      await expect(
        sql`INSERT INTO pastes (id, content) VALUES ('test-blank', '   ')`,
      ).rejects.toThrow();
    });

    it("persists a valid paste record with exact character preservation", async () => {
      await ensureSchemaReady();
      const db = getDb();
      const id = `int-${Date.now()}`;
      insertedIds.push(id);

      const originalContent = "  hello world\n\tpreserved  ";
      await db.insert(pastes).values({
        id,
        content: originalContent,
        ttlSeconds: 60,
        maxViews: 2,
        remainingViews: 2,
        expiresAt: new Date(Date.now() + 60_000),
      });

      const rows = await db.select().from(pastes).where(eq(pastes.id, id));
      expect(rows[0]?.content).toBe(originalContent);
      expect(rows[0]?.remainingViews).toBe(2);
    });
  },
);
