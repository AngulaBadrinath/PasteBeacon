import { randomBytes } from "node:crypto";

const DEFAULT_ID_BYTES = 16; // 128 bits of cryptographic randomness -> 22 base64url chars
const URL_SAFE_ID_REGEX = /^[A-Za-z0-9_-]{12,64}$/;

/**
 * Generates a cryptographically random URL-safe identifier (128+ bits entropy).
 * Uses Node.js `crypto.randomBytes` with `base64url` encoding (no padding).
 */
export function generatePasteId(byteLength: number = DEFAULT_ID_BYTES): string {
  if (!Number.isInteger(byteLength) || byteLength < 16) {
    throw new Error("Paste ID generator requires at least 16 random bytes (128 bits).");
  }
  return randomBytes(byteLength).toString("base64url");
}

export function isValidPasteIdFormat(id: string): boolean {
  return URL_SAFE_ID_REGEX.test(id);
}

/**
 * Detects PostgreSQL unique constraint violation (`23505`) across Drizzle/Neon error shapes.
 */
export function isUniqueViolationError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const record = error as { code?: unknown; cause?: unknown };
  if (record.code === "23505") {
    return true;
  }
  if (record.cause && typeof record.cause === "object") {
    const cause = record.cause as { code?: unknown };
    if (cause.code === "23505") {
      return true;
    }
  }
  return false;
}
