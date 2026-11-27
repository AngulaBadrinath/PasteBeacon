import { describe, expect, it } from "vitest";
import {
  computeExpiresAt,
  isPasteExpired,
  parseTestNowMsHeader,
  resolveExpiryNow,
} from "@/lib/time/clock";

describe("request time and deterministic TTL clock", () => {
  it("parses valid non-negative integer epoch millisecond headers", () => {
    expect(parseTestNowMsHeader("0")).toBe(0);
    expect(parseTestNowMsHeader("1767225600000")).toBe(1_767_225_600_000);
    expect(parseTestNowMsHeader("  1767225600000  ")).toBe(1_767_225_600_000);
  });

  it("rejects invalid, negative, fractional, or empty x-test-now-ms values", () => {
    expect(parseTestNowMsHeader(null)).toBeNull();
    expect(parseTestNowMsHeader("")).toBeNull();
    expect(parseTestNowMsHeader("-100")).toBeNull();
    expect(parseTestNowMsHeader("1000.5")).toBeNull();
    expect(parseTestNowMsHeader("not-a-number")).toBeNull();
    expect(parseTestNowMsHeader("99999999999999999")).toBeNull();
  });

  it("uses x-test-now-ms strictly when TEST_MODE=1 and header is valid", () => {
    const headers = new Headers({ "x-test-now-ms": "1767225600000" });
    const resolved = resolveExpiryNow(headers, { TEST_MODE: "1" });
    expect(resolved.getTime()).toBe(1_767_225_600_000);
  });

  it("ignores x-test-now-ms when TEST_MODE is disabled or unset", () => {
    const headers = new Headers({ "x-test-now-ms": "1000" });
    const before = Date.now();
    const resolvedUnset = resolveExpiryNow(headers, {});
    const resolvedZero = resolveExpiryNow(headers, { TEST_MODE: "0" });
    const after = Date.now();

    expect(resolvedUnset.getTime()).toBeGreaterThanOrEqual(before);
    expect(resolvedUnset.getTime()).toBeLessThanOrEqual(after);
    expect(resolvedZero.getTime()).toBeGreaterThanOrEqual(before);
  });

  it("falls back to real system time when TEST_MODE=1 header is absent or invalid", () => {
    const before = Date.now();
    const absent = resolveExpiryNow(new Headers(), { TEST_MODE: "1" });
    const invalid = resolveExpiryNow(
      new Headers({ "x-test-now-ms": "abc" }),
      { TEST_MODE: "1" },
    );
    const after = Date.now();

    expect(absent.getTime()).toBeGreaterThanOrEqual(before);
    expect(absent.getTime()).toBeLessThanOrEqual(after);
    expect(invalid.getTime()).toBeGreaterThanOrEqual(before);
  });

  it("computes expires_at accurately and expires at or after the exact boundary", () => {
    const base = new Date(1_767_225_600_000);
    const expiresAt = computeExpiresAt(60, base);
    expect(expiresAt?.getTime()).toBe(1_767_225_660_000);
    expect(computeExpiresAt(undefined, base)).toBeNull();

    // 1ms before expiry -> available
    expect(isPasteExpired(expiresAt, new Date(1_767_225_659_999))).toBe(false);
    // Exact boundary -> expired
    expect(isPasteExpired(expiresAt, new Date(1_767_225_660_000))).toBe(true);
    // 1ms after expiry -> expired
    expect(isPasteExpired(expiresAt, new Date(1_767_225_660_001))).toBe(true);
    // No TTL -> never expired
    expect(isPasteExpired(null, new Date(1_767_225_660_001))).toBe(false);
  });
});
