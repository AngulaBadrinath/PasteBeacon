import { getSqlClient } from "./client";

const SCHEMA_BOOTSTRAP_LOCK_KEY = 84729104;

let schemaReadyPromise: Promise<void> | null = null;
let schemaReadyForUrl: string | null = null;

/**
 * Ensures the minimal P0 `pastes` table and index exist without requiring manual
 * shell access. Uses a fast `to_regclass` check first, and only runs DDL inside
 * a single Neon HTTP batch transaction guarded by `pg_advisory_xact_lock` when
 * the table is absent. Transaction-level locks auto-release on commit/rollback.
 */
export async function ensureSchemaReady(): Promise<void> {
  const currentUrl = process.env.DATABASE_URL ?? null;

  if (schemaReadyPromise && schemaReadyForUrl === currentUrl) {
    return schemaReadyPromise;
  }

  schemaReadyForUrl = currentUrl;
  schemaReadyPromise = runSchemaReadinessCheck().catch((error: unknown) => {
    schemaReadyPromise = null;
    throw error;
  });

  return schemaReadyPromise;
}

async function runSchemaReadinessCheck(): Promise<void> {
  const sql = getSqlClient();
  const existing = await sql`SELECT to_regclass('public.pastes') AS table_name`;
  const row = existing[0] as { table_name: string | null } | undefined;

  if (row?.table_name === "pastes") {
    return;
  }

  await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(${SCHEMA_BOOTSTRAP_LOCK_KEY})`,
    sql`
      CREATE TABLE IF NOT EXISTS pastes (
        id text PRIMARY KEY,
        content text NOT NULL,
        ttl_seconds integer,
        max_views integer,
        remaining_views integer,
        expires_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT pastes_content_non_blank CHECK (char_length(btrim(content)) > 0),
        CONSTRAINT pastes_ttl_positive CHECK (ttl_seconds IS NULL OR ttl_seconds >= 1),
        CONSTRAINT pastes_max_views_positive CHECK (max_views IS NULL OR max_views >= 1),
        CONSTRAINT pastes_remaining_views_non_negative CHECK (remaining_views IS NULL OR remaining_views >= 0)
      )
    `,
    sql`
      CREATE INDEX IF NOT EXISTS idx_pastes_expires_at
      ON pastes (expires_at)
      WHERE expires_at IS NOT NULL
    `,
  ]);
}

export function resetSchemaReadinessCache(): void {
  schemaReadyPromise = null;
  schemaReadyForUrl = null;
}
