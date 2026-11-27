import { getDatabaseUrl } from "@/lib/env";
import { pingDatabase } from "./client";

export interface DatabaseCheckResult {
  ok: boolean;
  exitCode: 0 | 1;
  message: string;
}

export interface DatabaseCheckDependencies {
  getDatabaseUrl: () => string | null;
  pingDatabase: () => Promise<boolean>;
}

const defaultDependencies: DatabaseCheckDependencies = {
  getDatabaseUrl: () => getDatabaseUrl(),
  pingDatabase: () => pingDatabase(),
};

/**
 * Safely verifies database connectivity with a harmless `SELECT 1` ping.
 * Never logs or returns connection strings, credentials, env objects, or stack traces.
 */
export async function runDatabaseCheck(
  deps: DatabaseCheckDependencies = defaultDependencies,
): Promise<DatabaseCheckResult> {
  let databaseUrl: string | null;
  try {
    databaseUrl = deps.getDatabaseUrl();
  } catch {
    return {
      ok: false,
      exitCode: 1,
      message:
        "Database check failed: DATABASE_URL is invalid. Expected a PostgreSQL connection URL.",
    };
  }

  if (!databaseUrl) {
    return {
      ok: false,
      exitCode: 1,
      message:
        "Database check failed: DATABASE_URL is not configured. Set it in .env.local or your environment.",
    };
  }

  try {
    const healthy = await deps.pingDatabase();
    if (!healthy) {
      return {
        ok: false,
        exitCode: 1,
        message:
          "Database check failed: PostgreSQL did not respond to SELECT 1.",
      };
    }

    return {
      ok: true,
      exitCode: 0,
      message: "Database check passed: PostgreSQL responded to SELECT 1.",
    };
  } catch {
    return {
      ok: false,
      exitCode: 1,
      message:
        "Database check failed: unable to connect or execute SELECT 1.",
    };
  }
}
