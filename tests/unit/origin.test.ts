import { describe, expect, it } from "vitest";
import { resolveApplicationOrigin } from "@/lib/http/origin";

describe("application origin resolution", () => {
  it("prefers explicit NEXT_PUBLIC_APP_URL when configured", () => {
    const request = new Request("https://internal.example.net/api/pastes", {
      headers: { host: "spoofed.example.org" },
    });

    const origin = resolveApplicationOrigin(request, {
      NEXT_PUBLIC_APP_URL: "https://pastebeacon.vercel.app/some/path",
    });

    expect(origin).toBe("https://pastebeacon.vercel.app");
  });

  it("uses validated x-forwarded-proto and x-forwarded-host when configured URL is absent", () => {
    const request = new Request("https://internal.example.net/api/pastes", {
      headers: {
        "x-forwarded-proto": "https",
        "x-forwarded-host": "custom.pastebeacon.dev",
      },
    });

    expect(resolveApplicationOrigin(request, {})).toBe(
      "https://custom.pastebeacon.dev",
    );
  });

  it("ignores malformed or injected host headers and falls back to request URL origin", () => {
    const request = new Request("https://app.example.com/api/pastes", {
      headers: {
        "x-forwarded-host": "evil.com/phish?x=1",
      },
    });

    expect(resolveApplicationOrigin(request, {})).toBe(
      "https://app.example.com",
    );
  });
});
