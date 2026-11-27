import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { DB_HEALTH_TIMEOUT_MS, getDatabaseUrl, requireDatabaseUrl } from "@/config/env";
import * as schema from "./schema";

export type PasteBeaconDb = NeonHttpDatabase<typeof schema>;

let cachedConnectionUrl: string | null = null;
let cachedSql: NeonQueryFunction<false, false> | null = null;
let cachedDb: PasteBeaconDb | null = null;

function assertServerOnly(): void {
  if (typeof window !== "undefined") {
    throw new Error("Database client cannot be imported or used in the browser.");
  }
}

export function getSqlClient(): NeonQueryFunction<false, false> {
  assertServerOnly();
  const databaseUrl = requireDatabaseUrl();

  if (cachedSql && cachedConnectionUrl === databaseUrl) {
    return cachedSql;
  }

  cachedSql = neon(databaseUrl);
  cachedConnectionUrl = databaseUrl;
  cachedDb = drizzle({ client: cachedSql, schema });

  return cachedSql;
}

export function getDb(): PasteBeaconDb {
  assertServerOnly();
  const databaseUrl = requireDatabaseUrl();

  if (cachedDb && cachedConnectionUrl === databaseUrl) {
    return cachedDb;
  }

  const sqlClient = getSqlClient();
  cachedDb = drizzle({ client: sqlClient, schema });
  return cachedDb;
}

export function hasConfiguredDatabase(): boolean {
  assertServerOnly();
  try {
    return getDatabaseUrl() !== null;
  } catch {
    return false;
  }
}

export async function pingDatabase(
  timeoutMs: number = DB_HEALTH_TIMEOUT_MS,
): Promise<boolean> {
  assertServerOnly();

  let databaseUrl: string | null;
  try {
    databaseUrl = getDatabaseUrl();
  } catch {
    return false;
  }

  if (!databaseUrl) {
    return false;
  }

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const sqlClient = neon(databaseUrl, {
      fetchOptions: { signal: controller.signal },
    });
    const pingPromise = sqlClient`SELECT 1 AS ok`;
    const timeoutPromise = new Promise<never>((_, reject) => {
      controller.signal.addEventListener(
        "abort",
        () => reject(new Error("Database ping timed out")),
        { once: true },
      );
    });

    await Promise.race([pingPromise, timeoutPromise]);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timeoutHandle);
  }
}
