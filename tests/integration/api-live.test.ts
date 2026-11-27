import { afterAll, afterEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { getDb, pastes } from "@/db";
import { GET as getHealthz } from "@/app/api/healthz/route";
import { POST as createPasteRoute } from "@/app/api/pastes/route";
import { GET as getPasteRoute } from "@/app/api/pastes/[id]/route";
import { getPasteForHtmlView } from "@/services/paste";

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());

describe.skipIf(!hasDatabaseUrl)(
  "Live Neon PostgreSQL API routes, deterministic TTL, concurrency, and failure handling",
  () => {
    const createdIds: string[] = [];
    const originalTestMode = process.env.TEST_MODE;
    const originalDbUrl = process.env.DATABASE_URL;

    afterEach(() => {
      if (originalTestMode === undefined) delete process.env.TEST_MODE;
      else process.env.TEST_MODE = originalTestMode;
      if (originalDbUrl === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = originalDbUrl;
    });

    afterAll(async () => {
      if (!originalDbUrl?.trim() || createdIds.length === 0) return;
      process.env.DATABASE_URL = originalDbUrl;
      const db = getDb();
      for (const id of createdIds) {
        await db.delete(pastes).where(eq(pastes.id, id));
      }
    });

    it("returns HTTP 200 { ok: true } from /api/healthz against live Neon DB", async () => {
      const res = await getHealthz();
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toContain("application/json");
      expect(await res.json()).toEqual({ ok: true });
    });

    it("supports full creation matrix, exact content preservation, and view-limit lifecycle via HTTP route handlers", async () => {
      const verbatim = "  leading line\n\tindented\nemoji 🚀 & <html>  ";

      // 1. Content-only (unlimited views, no TTL)
      const createUnlimited = await createPasteRoute(
        new Request("https://pastebeacon.test/api/pastes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: verbatim }),
        }),
      );
      expect(createUnlimited.status).toBe(201);
      expect(createUnlimited.headers.get("cache-control")).toContain("no-store");
      const unlimitedJson = (await createUnlimited.json()) as {
        id: string;
        url: string;
      };
      createdIds.push(unlimitedJson.id);
      expect(unlimitedJson.url).toBe(
        `https://pastebeacon.test/p/${unlimitedJson.id}`,
      );

      for (let i = 0; i < 3; i += 1) {
        const fetchRes = await getPasteRoute(
          new Request(`https://pastebeacon.test/api/pastes/${unlimitedJson.id}`),
          { params: Promise.resolve({ id: unlimitedJson.id }) },
        );
        expect(fetchRes.status).toBe(200);
        expect(await fetchRes.json()).toEqual({
          content: verbatim,
          remaining_views: null,
          expires_at: null,
        });
      }

      // 2. max_views = 2 lifecycle + non-consuming HTML check
      const createLimited = await createPasteRoute(
        new Request("https://pastebeacon.test/api/pastes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "two-views", max_views: 2 }),
        }),
      );
      expect(createLimited.status).toBe(201);
      const limitedJson = (await createLimited.json()) as { id: string };
      createdIds.push(limitedJson.id);

      // HTML view must not consume API view
      const htmlCheck = await getPasteForHtmlView(limitedJson.id, new Date());
      expect(htmlCheck?.remainingViews).toBe(2);

      const first = await getPasteRoute(
        new Request(`https://pastebeacon.test/api/pastes/${limitedJson.id}`),
        { params: Promise.resolve({ id: limitedJson.id }) },
      );
      expect(first.status).toBe(200);
      expect(await first.json()).toEqual({
        content: "two-views",
        remaining_views: 1,
        expires_at: null,
      });

      const second = await getPasteRoute(
        new Request(`https://pastebeacon.test/api/pastes/${limitedJson.id}`),
        { params: Promise.resolve({ id: limitedJson.id }) },
      );
      expect(second.status).toBe(200);
      expect(await second.json()).toEqual({
        content: "two-views",
        remaining_views: 0,
        expires_at: null,
      });

      const third = await getPasteRoute(
        new Request(`https://pastebeacon.test/api/pastes/${limitedJson.id}`),
        { params: Promise.resolve({ id: limitedJson.id }) },
      );
      expect(third.status).toBe(404);

      // HTML view cannot access or revive exhausted paste
      const htmlAfterExhaust = await getPasteForHtmlView(
        limitedJson.id,
        new Date(),
      );
      expect(htmlAfterExhaust).toBeNull();
    });

    it("enforces combined constraints (view exhaustion before TTL AND TTL before views) with TEST_MODE=1", async () => {
      process.env.TEST_MODE = "1";
      const t0 = 1_893_456_000_000; // 2030-01-01T00:00:00.000Z

      // Case A: View limit exhausted before TTL
      const resA = await createPasteRoute(
        new Request("https://pastebeacon.test/api/pastes", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-test-now-ms": String(t0),
          },
          body: JSON.stringify({
            content: "views-first",
            ttl_seconds: 60,
            max_views: 1,
          }),
        }),
      );
      const { id: idA } = (await resA.json()) as { id: string };
      createdIds.push(idA);

      const getA1 = await getPasteRoute(
        new Request(`https://pastebeacon.test/api/pastes/${idA}`, {
          headers: { "x-test-now-ms": String(t0 + 10_000) },
        }),
        { params: Promise.resolve({ id: idA }) },
      );
      expect(getA1.status).toBe(200);

      const getA2 = await getPasteRoute(
        new Request(`https://pastebeacon.test/api/pastes/${idA}`, {
          headers: { "x-test-now-ms": String(t0 + 10_001) },
        }),
        { params: Promise.resolve({ id: idA }) },
      );
      expect(getA2.status).toBe(404);

      // Case B: TTL expires while views remain (and created_at stays actual system time)
      const beforeCreate = Date.now();
      const resB = await createPasteRoute(
        new Request("https://pastebeacon.test/api/pastes", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-test-now-ms": String(t0),
          },
          body: JSON.stringify({
            content: "ttl-first",
            ttl_seconds: 60,
            max_views: 5,
          }),
        }),
      );
      const afterCreate = Date.now();
      const { id: idB } = (await resB.json()) as { id: string };
      createdIds.push(idB);

      const db = getDb();
      const [dbRow] = await db
        .select({ createdAt: pastes.createdAt, updatedAt: pastes.updatedAt })
        .from(pastes)
        .where(eq(pastes.id, idB));
      expect(dbRow?.createdAt.getTime()).toBeGreaterThanOrEqual(
        beforeCreate - 5_000,
      );
      expect(dbRow?.createdAt.getTime()).toBeLessThanOrEqual(
        afterCreate + 5_000,
      );

      // 1ms before expiry -> 200
      const getBefore = await getPasteRoute(
        new Request(`https://pastebeacon.test/api/pastes/${idB}`, {
          headers: { "x-test-now-ms": String(t0 + 59_999) },
        }),
        { params: Promise.resolve({ id: idB }) },
      );
      expect(getBefore.status).toBe(200);

      // Exact boundary -> 404
      const getAt = await getPasteRoute(
        new Request(`https://pastebeacon.test/api/pastes/${idB}`, {
          headers: { "x-test-now-ms": String(t0 + 60_000) },
        }),
        { params: Promise.resolve({ id: idB }) },
      );
      expect(getAt.status).toBe(404);

      // After expiry -> 404
      const getAfter = await getPasteRoute(
        new Request(`https://pastebeacon.test/api/pastes/${idB}`, {
          headers: { "x-test-now-ms": String(t0 + 60_001) },
        }),
        { params: Promise.resolve({ id: idB }) },
      );
      expect(getAfter.status).toBe(404);

      // When TEST_MODE is disabled, x-test-now-ms=0 is ignored so real clock applies
      delete process.env.TEST_MODE;
      const createReal = await createPasteRoute(
        new Request("https://pastebeacon.test/api/pastes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "real-clock", ttl_seconds: 1 }),
        }),
      );
      const { id: realId } = (await createReal.json()) as { id: string };
      createdIds.push(realId);

      // Wait 1100ms so real clock expires it, then pass x-test-now-ms: 0 -> still 404
      await new Promise((resolve) => setTimeout(resolve, 1_100));
      const getIgnoredHeader = await getPasteRoute(
        new Request(`https://pastebeacon.test/api/pastes/${realId}`, {
          headers: { "x-test-now-ms": "0" },
        }),
        { params: Promise.resolve({ id: realId }) },
      );
      expect(getIgnoredHeader.status).toBe(404);
    });

    it("Test 1 (Concurrency): enforces max_views = 1 across 25 parallel HTTP requests", async () => {
      const c1 = await createPasteRoute(
        new Request("https://pastebeacon.test/api/pastes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "http-race-1", max_views: 1 }),
        }),
      );
      const { id: id1 } = (await c1.json()) as { id: string };
      createdIds.push(id1);

      const res1 = await Promise.all(
        Array.from({ length: 25 }, () =>
          getPasteRoute(
            new Request(`https://pastebeacon.test/api/pastes/${id1}`),
            { params: Promise.resolve({ id: id1 }) },
          ),
        ),
      );
      expect(res1.filter((r) => r.status === 200)).toHaveLength(1);
      expect(res1.filter((r) => r.status === 404)).toHaveLength(24);

      const db = getDb();
      const [row1] = await db
        .select({ remainingViews: pastes.remainingViews })
        .from(pastes)
        .where(eq(pastes.id, id1));
      expect(row1?.remainingViews).toBe(0);
    }, 15_000);

    it("Test 2 (Concurrency): enforces max_views = 5 across 25 parallel HTTP requests", async () => {
      const c5 = await createPasteRoute(
        new Request("https://pastebeacon.test/api/pastes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "http-race-5", max_views: 5 }),
        }),
      );
      const { id: id5 } = (await c5.json()) as { id: string };
      createdIds.push(id5);

      const res5 = await Promise.all(
        Array.from({ length: 25 }, () =>
          getPasteRoute(
            new Request(`https://pastebeacon.test/api/pastes/${id5}`),
            { params: Promise.resolve({ id: id5 }) },
          ),
        ),
      );
      expect(res5.filter((r) => r.status === 200)).toHaveLength(5);
      expect(res5.filter((r) => r.status === 404)).toHaveLength(20);

      const db = getDb();
      const [row5] = await db
        .select({ remainingViews: pastes.remainingViews })
        .from(pastes)
        .where(eq(pastes.id, id5));
      expect(row5?.remainingViews).toBe(0);
    }, 15_000);

    it("Test 3 (Concurrency): serves all 25 parallel HTTP requests for unlimited views with null counter", async () => {
      const cUnl = await createPasteRoute(
        new Request("https://pastebeacon.test/api/pastes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "http-race-unlimited" }),
        }),
      );
      const { id: idUnl } = (await cUnl.json()) as { id: string };
      createdIds.push(idUnl);

      const resUnl = await Promise.all(
        Array.from({ length: 25 }, () =>
          getPasteRoute(
            new Request(`https://pastebeacon.test/api/pastes/${idUnl}`),
            { params: Promise.resolve({ id: idUnl }) },
          ),
        ),
      );
      expect(resUnl.filter((r) => r.status === 200)).toHaveLength(25);

      const db = getDb();
      const [rowUnl] = await db
        .select({ remainingViews: pastes.remainingViews })
        .from(pastes)
        .where(eq(pastes.id, idUnl));
      expect(rowUnl?.remainingViews).toBeNull();
    }, 15_000);

    it("handles database outage truthfully without leaking secrets or returning 404", async () => {
      const validId = "abcdefghijklmnop123456";
      process.env.DATABASE_URL =
        "postgresql://baduser:top_secret_pw@nonexistent.invalid/db?sslmode=require";

      const healthRes = await getHealthz();
      expect(healthRes.status).toBe(200);
      const healthBody = await healthRes.json();
      expect(healthBody).toEqual({ ok: false });

      const createFail = await createPasteRoute(
        new Request("https://pastebeacon.test/api/pastes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "fail-test" }),
        }),
      );
      expect(createFail.status).toBe(503);
      const createBody = JSON.stringify(await createFail.json());
      expect(createBody).not.toContain("top_secret_pw");

      const getFail = await getPasteRoute(
        new Request(`https://pastebeacon.test/api/pastes/${validId}`),
        { params: Promise.resolve({ id: validId }) },
      );
      expect(getFail.status).toBe(503);
      const getBody = JSON.stringify(await getFail.json());
      expect(getBody).not.toContain("top_secret_pw");
    });
  },
);
