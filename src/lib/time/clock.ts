import { isTestModeEnabled } from "@/lib/env";

const TEST_NOW_HEADER = "x-test-now-ms";
const NON_NEGATIVE_INT_REGEX = /^\d+$/;
const MAX_VALID_EPOCH_MS = 8.64e15;

export interface HeaderReader {
  get(name: string): string | null;
}

export function getActualNow(): Date {
  return new Date();
}

/**
 * Parses `x-test-now-ms` strictly as a non-negative integer millisecond epoch.
 * Returns null if absent, empty, non-numeric, negative, fractional, or out of Date range.
 */
export function parseTestNowMsHeader(rawValue: string | null | undefined): number | null {
  if (!rawValue) {
    return null;
  }

  const trimmed = rawValue.trim();
  if (!NON_NEGATIVE_INT_REGEX.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);
  if (
    !Number.isSafeInteger(parsed) ||
    parsed < 0 ||
    parsed > MAX_VALID_EPOCH_MS
  ) {
    return null;
  }

  return parsed;
}

/**
 * Resolves the effective clock for expiry calculations ONLY.
 * Honors `x-test-now-ms` strictly when `TEST_MODE=1` and the header is valid;
 * otherwise falls back to actual system time.
 */
export function resolveExpiryNow(
  headers?: HeaderReader | null,
  rawEnv: Record<string, string | undefined> = process.env,
): Date {
  if (!headers || !isTestModeEnabled(rawEnv)) {
    return getActualNow();
  }

  const testNowMs = parseTestNowMsHeader(headers.get(TEST_NOW_HEADER));
  if (testNowMs === null) {
    return getActualNow();
  }

  return new Date(testNowMs);
}

/**
 * Computes `expires_at` from `ttl_seconds` and the effective expiry clock.
 */
export function computeExpiresAt(
  ttlSeconds: number | undefined,
  effectiveNow: Date,
): Date | null {
  if (ttlSeconds === undefined) {
    return null;
  }

  const expiresMs = effectiveNow.getTime() + ttlSeconds * 1_000;
  if (!Number.isFinite(expiresMs) || expiresMs > MAX_VALID_EPOCH_MS) {
    throw new Error("Calculated expiration timestamp exceeds supported range.");
  }

  return new Date(expiresMs);
}

/**
 * Paste is expired at or after its expiration timestamp (`now >= expires_at`).
 */
export function isPasteExpired(
  expiresAt: Date | null,
  effectiveNow: Date,
): boolean {
  if (!expiresAt) {
    return false;
  }
  return effectiveNow.getTime() >= expiresAt.getTime();
}
