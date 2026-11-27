import { afterAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { getDb, pastes } from "@/db";
import {
  createPaste,
  getPasteForApi,
  getPasteForHtmlView,
} from "@/services/paste";

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());

describe.skipIf(!hasDatabaseUrl)(
  "PostgreSQL paste lifecycle, deterministic TTL, and concurrency",
  () => {
    const createdIds: string[] = [];

    afterAll(async () => {
      if (!hasDatabaseUrl || createdIds.length === 0) return;
      const db = getDb();
      for (const id of createdIds) {
        await db.delete(pastes).where(eq(pastes.id, id));
      }
    });

    it("enforces max_views = 1 atomically under 25 concurrent API fetches", async () => {
      const created = await createPaste(
        { content: "single-use secret", max_views: 1 },
        new Date(),
      );
      createdIds.push(created.id);

      // HTML view must NOT consume the single permitted API view
      const htmlBefore = await getPasteForHtmlView(created.id, new Date());
      expect(htmlBefore?.content).toBe("single-use secret");
      expect(htmlBefore?.remainingViews).toBe(1);

      const results = await Promise.all(
        Array.from({ length: 25 }, () =>
          getPasteForApi(created.id, new Date()),
        ),
      );

      const successes = results.filter((item) => item !== null);
      const misses = results.filter((item) => item === null);

      expect(successes).toHaveLength(1);
      expect(misses).toHaveLength(24);
      expect(successes[0]?.remaining_views).toBe(0);

      const db = getDb();
      const rows = await db
        .select({ remainingViews: pastes.remainingViews })
        .from(pastes)
        .where(eq(pastes.id, created.id));
      expect(rows[0]?.remainingViews).toBe(0);
    }, 15_000);

    it("enforces max_views = 5 atomically under 25 concurrent API fetches", async () => {
      const created = await createPaste(
        { content: "five-use secret", max_views: 5 },
        new Date(),
      );
      createdIds.push(created.id);

      const results = await Promise.all(
        Array.from({ length: 25 }, () =>
          getPasteForApi(created.id, new Date()),
        ),
      );

      const successes = results.filter((item) => item !== null);
      expect(successes).toHaveLength(5);

      const remainingValues = successes
        .map((item) => item.remaining_views)
        .sort((a, b) => Number(a) - Number(b));
      expect(remainingValues).toEqual([0, 1, 2, 3, 4]);
    }, 15_000);

    it("enforces deterministic TTL boundaries and combined constraints in PostgreSQL", async () => {
      const t0 = new Date("2030-01-01T00:00:00.000Z");
      const created = await createPaste(
        { content: "ttl + views", ttl_seconds: 60, max_views: 5 },
        t0,
      );
      createdIds.push(created.id);

      // 1ms before expiry -> succeeds
      const before = await getPasteForApi(
        created.id,
        new Date(t0.getTime() + 59_999),
      );
      expect(before?.remaining_views).toBe(4);

      // At exact expiry -> unavailable
      const atExpiry = await getPasteForApi(
        created.id,
        new Date(t0.getTime() + 60_000),
      );
      expect(atExpiry).toBeNull();

      // After expiry -> unavailable
      const afterExpiry = await getPasteForApi(
        created.id,
        new Date(t0.getTime() + 60_001),
      );
      expect(afterExpiry).toBeNull();
    }, 15_000);
  },
);
