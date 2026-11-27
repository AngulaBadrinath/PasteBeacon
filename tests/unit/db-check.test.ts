import { describe, expect, it } from "vitest";
import { runDatabaseCheck } from "@/db/health-check";

describe("db:check health command helper", () => {
  it("fails with exitCode 1 and clear non-secret message when DATABASE_URL is missing", async () => {
    const result = await runDatabaseCheck({
      getDatabaseUrl: () => null,
      pingDatabase: async () => true,
    });

    expect(result.ok).toBe(false);
    expect(result.exitCode).toBe(1);
    expect(result.message).toContain("DATABASE_URL is not configured");
  });

  it("fails with exitCode 1 without leaking invalid URL secrets", async () => {
    const result = await runDatabaseCheck({
      getDatabaseUrl: () => {
        throw new Error("Invalid postgres://user:super_secret_pw@host/db");
      },
      pingDatabase: async () => false,
    });

    expect(result.ok).toBe(false);
    expect(result.exitCode).toBe(1);
    expect(result.message).not.toContain("super_secret_pw");
    expect(result.message).not.toContain("postgres://");
  });

  it("fails with exitCode 1 when PostgreSQL ping returns false or throws", async () => {
    const falseResult = await runDatabaseCheck({
      getDatabaseUrl: () => "postgresql://u:super_secret_pw@host/db",
      pingDatabase: async () => false,
    });
    expect(falseResult.ok).toBe(false);
    expect(falseResult.exitCode).toBe(1);
    expect(falseResult.message).not.toContain("super_secret_pw");

    const throwResult = await runDatabaseCheck({
      getDatabaseUrl: () => "postgresql://u:super_secret_pw@host/db",
      pingDatabase: async () => {
        throw new Error("ECONNREFUSED postgresql://u:super_secret_pw@host/db");
      },
    });
    expect(throwResult.ok).toBe(false);
    expect(throwResult.exitCode).toBe(1);
    expect(throwResult.message).not.toContain("super_secret_pw");
  });

  it("passes with exitCode 0 and non-secret message when SELECT 1 succeeds", async () => {
    const result = await runDatabaseCheck({
      getDatabaseUrl: () => "postgresql://u:super_secret_pw@host/db",
      pingDatabase: async () => true,
    });

    expect(result.ok).toBe(true);
    expect(result.exitCode).toBe(0);
    expect(result.message).toContain("SELECT 1");
    expect(result.message).not.toContain("super_secret_pw");
  });
});
