import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  getDatabaseUrl,
  getMigrationDatabaseUrl,
  isTestModeEnabled,
  parseServerEnv,
  requireDatabaseUrl,
} from "@/lib/env";

describe("server environment validation", () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it("allows missing DATABASE_URL so builds succeed without runtime DB credentials", () => {
    const parsed = parseServerEnv({ NODE_ENV: "production" });
    expect(parsed.NODE_ENV).toBe("production");
    expect(parsed.DATABASE_URL).toBeUndefined();
    expect(parsed.TEST_MODE).toBeUndefined();
    expect(parsed.MAX_PASTE_BYTES).toBeUndefined();
    expect(getDatabaseUrl({ NODE_ENV: "production" })).toBeNull();
    expect(getMigrationDatabaseUrl({ NODE_ENV: "production" })).toBeNull();
  });

  it("does not accidentally activate TEST_MODE in normal execution", () => {
    expect(isTestModeEnabled({})).toBe(false);
    expect(isTestModeEnabled({ NODE_ENV: "production" })).toBe(false);
    expect(isTestModeEnabled({ TEST_MODE: "0" })).toBe(false);
    expect(isTestModeEnabled({ TEST_MODE: "1" })).toBe(true);
  });

  it("accepts valid PostgreSQL URLs and handles optional DATABASE_URL_UNPOOLED fallback", () => {
    const both = {
      DATABASE_URL: "postgresql://u:p@pooler.example.net/db?sslmode=require",
      DATABASE_URL_UNPOOLED:
        "postgresql://u:p@direct.example.net/db?sslmode=require",
    };
    expect(getDatabaseUrl(both)).toBe(both.DATABASE_URL);
    expect(getMigrationDatabaseUrl(both)).toBe(both.DATABASE_URL_UNPOOLED);

    const pooledOnly = {
      DATABASE_URL: "postgresql://u:p@pooler.example.net/db?sslmode=require",
    };
    expect(getMigrationDatabaseUrl(pooledOnly)).toBe(pooledOnly.DATABASE_URL);
  });

  it("rejects non-PostgreSQL DATABASE_URL or DATABASE_URL_UNPOOLED values", () => {
    expect(() =>
      parseServerEnv({ DATABASE_URL: "mysql://user:pass@db.example.com/app" }),
    ).toThrow();
    expect(() =>
      parseServerEnv({
        DATABASE_URL_UNPOOLED: "sqlite://./local.db",
      }),
    ).toThrow();
  });

  it("rejects invalid TEST_MODE or NEXT_PUBLIC_APP_URL values", () => {
    expect(() => parseServerEnv({ TEST_MODE: "true" })).toThrow();
    expect(() =>
      parseServerEnv({ NEXT_PUBLIC_APP_URL: "ftp://invalid.example.com" }),
    ).toThrow();
  });

  it("throws when requiring DATABASE_URL if unset", () => {
    expect(() => requireDatabaseUrl({ NODE_ENV: "development" })).toThrow(
      /DATABASE_URL is not configured/,
    );
  });

  it("blocks server env access if window is defined", () => {
    (globalThis as { window?: unknown }).window = {};
    expect(() =>
      getDatabaseUrl({ DATABASE_URL: "postgresql://u:p@h/d" }),
    ).toThrow(/browser/i);
  });

  it("gives shell-supplied env vars precedence over --env-file-if-exists and tolerates missing file", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pb-env-"));
    const envFile = path.join(tmpDir, ".env.test");
    try {
      fs.writeFileSync(
        envFile,
        "PB_SAMPLE_OVERRIDE=from_file\nPB_SAMPLE_FILE_ONLY=only_in_file\n",
        "utf8",
      );

      const output = execFileSync(
        process.execPath,
        [
          `--env-file-if-exists=${envFile}`,
          "--env-file-if-exists=" + path.join(tmpDir, "missing.env"),
          "-e",
          "console.log(JSON.stringify({ override: process.env.PB_SAMPLE_OVERRIDE, fileOnly: process.env.PB_SAMPLE_FILE_ONLY }))",
        ],
        {
          env: {
            ...process.env,
            PB_SAMPLE_OVERRIDE: "from_shell",
          },
          encoding: "utf8",
        },
      );

      expect(JSON.parse(output.trim())).toEqual({
        override: "from_shell",
        fileOnly: "only_in_file",
      });
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
