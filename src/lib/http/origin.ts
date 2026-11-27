import { getServerEnv } from "@/lib/env";

const SAFE_HOST_REGEX = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/;

function pickFirstHeaderValue(raw: string | null): string | null {
  if (!raw) return null;
  const first = raw.split(",")[0]?.trim();
  return first && first.length > 0 ? first : null;
}

/**
 * Resolves the canonical public application origin without hardcoded localhost literals.
 * Priority:
 * 1. Explicit `NEXT_PUBLIC_APP_URL` environment configuration.
 * 2. Request URL origin paired with validated host/proto headers.
 */
export function resolveApplicationOrigin(
  request: Pick<Request, "headers" | "url">,
  rawEnv: Record<string, string | undefined> = process.env,
): string {
  const configured = rawEnv.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return new URL(configured).origin;
  }

  // Fallback to server env parser when using process.env directly
  if (rawEnv === process.env) {
    const env = getServerEnv();
    if (env.NEXT_PUBLIC_APP_URL) {
      return new URL(env.NEXT_PUBLIC_APP_URL).origin;
    }
  }

  const requestUrl = new URL(request.url);
  const forwardedHost = pickFirstHeaderValue(
    request.headers.get("x-forwarded-host"),
  );
  const directHost = pickFirstHeaderValue(request.headers.get("host"));
  const candidateHost = forwardedHost ?? directHost;

  const forwardedProto = pickFirstHeaderValue(
    request.headers.get("x-forwarded-proto"),
  );
  const protocol =
    forwardedProto === "https" || forwardedProto === "http"
      ? forwardedProto
      : requestUrl.protocol.replace(":", "");

  if (candidateHost && SAFE_HOST_REGEX.test(candidateHost)) {
    return `${protocol}://${candidateHost}`;
  }

  return requestUrl.origin;
}
