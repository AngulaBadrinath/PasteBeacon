import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z
    .string()
    .trim()
    .min(1, "DATABASE_URL must not be empty")
    .refine(
      (value) =>
        value.startsWith("postgres://") || value.startsWith("postgresql://"),
      "DATABASE_URL must be a PostgreSQL connection string",
    )
    .optional(),
  DATABASE_URL_UNPOOLED: z
    .string()
    .trim()
    .min(1)
    .refine(
      (value) =>
        value.startsWith("postgres://") || value.startsWith("postgresql://"),
      "DATABASE_URL_UNPOOLED must be a PostgreSQL connection string",
    )
    .optional(),
  TEST_MODE: z.enum(["0", "1"]).optional(),
  NEXT_PUBLIC_APP_URL: z
    .string()
    .trim()
    .url("NEXT_PUBLIC_APP_URL must be a valid URL")
    .refine(
      (value) => value.startsWith("http://") || value.startsWith("https://"),
      "NEXT_PUBLIC_APP_URL must use http or https",
    )
    .optional(),
  MAX_PASTE_BYTES: z.coerce
    .number()
    .int()
    .positive()
    .max(50 * 1024 * 1024)
    .optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

function assertServerContext(): void {
  if (typeof window !== "undefined") {
    throw new Error("Server environment configuration cannot be accessed in the browser.");
  }
}

function normalizeOptionalString(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function parseServerEnv(
  rawEnv: Record<string, string | undefined> = process.env,
): ServerEnv {
  const normalized = {
    NODE_ENV: normalizeOptionalString(rawEnv.NODE_ENV),
    DATABASE_URL: normalizeOptionalString(rawEnv.DATABASE_URL),
    DATABASE_URL_UNPOOLED: normalizeOptionalString(rawEnv.DATABASE_URL_UNPOOLED),
    TEST_MODE: normalizeOptionalString(rawEnv.TEST_MODE),
    NEXT_PUBLIC_APP_URL: normalizeOptionalString(rawEnv.NEXT_PUBLIC_APP_URL),
    MAX_PASTE_BYTES: normalizeOptionalString(rawEnv.MAX_PASTE_BYTES),
  };

  return serverEnvSchema.parse(normalized);
}

export function getServerEnv(): ServerEnv {
  assertServerContext();
  return parseServerEnv(process.env);
}

export function getDatabaseUrl(
  rawEnv: Record<string, string | undefined> = process.env,
): string | null {
  assertServerContext();
  const parsed = parseServerEnv(rawEnv);
  return parsed.DATABASE_URL ?? null;
}

export function getMigrationDatabaseUrl(
  rawEnv: Record<string, string | undefined> = process.env,
): string | null {
  assertServerContext();
  const parsed = parseServerEnv(rawEnv);
  return parsed.DATABASE_URL_UNPOOLED ?? parsed.DATABASE_URL ?? null;
}

export function requireDatabaseUrl(
  rawEnv: Record<string, string | undefined> = process.env,
): string {
  const url = getDatabaseUrl(rawEnv);
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return url;
}

export function isTestModeEnabled(
  rawEnv: Record<string, string | undefined> = process.env,
): boolean {
  assertServerContext();
  const parsed = parseServerEnv(rawEnv);
  return parsed.TEST_MODE === "1";
}
