import { describe, expect, it } from "vitest";
import { checkHealth } from "@/services/paste";

describe("health service", () => {
  it("returns { ok: true } when persistence check succeeds", async () => {
    const result = await checkHealth({
      checkDatabase: async () => true,
    });
    expect(result).toEqual({ ok: true });
  });

  it("returns { ok: false } when persistence check returns false", async () => {
    const result = await checkHealth({
      checkDatabase: async () => false,
    });
    expect(result).toEqual({ ok: false });
  });

  it("swallows underlying error details and returns { ok: false }", async () => {
    const result = await checkHealth({
      checkDatabase: async () => {
        throw new Error("postgresql://secret:password@internal-host/db failed");
      },
    });
    expect(result).toEqual({ ok: false });
    expect(JSON.stringify(result)).not.toContain("secret");
  });
});
