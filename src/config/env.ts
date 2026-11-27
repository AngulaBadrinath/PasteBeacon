export {
  getDatabaseUrl,
  getMigrationDatabaseUrl,
  getServerEnv,
  isTestModeEnabled,
  parseServerEnv,
  requireDatabaseUrl,
  type ServerEnv,
} from "@/lib/env";

export const APP_NAME = "PasteBeacon";
export const APP_TAGLINE = "Share snippets. Control access. Leave no clutter.";
export const DEFAULT_MAX_PASTE_BYTES = 1_048_576;
export const DB_HEALTH_TIMEOUT_MS = 3_000;
