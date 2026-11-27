import { getServerEnv } from "@/lib/env";
import { jsonNoStore } from "@/lib/http/json";
import { resolveApplicationOrigin } from "@/lib/http/origin";
import { resolveExpiryNow } from "@/lib/time/clock";
import { validateCreatePastePayload } from "@/lib/validation/paste";
import { createPaste } from "@/services/paste";
import type { ApiErrorResponse, CreatePasteResponse } from "@/types/paste";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type");
  if (!contentType || !contentType.toLowerCase().includes("application/json")) {
    return jsonNoStore<ApiErrorResponse>(
      { error: "Content-Type must be application/json" },
      { status: 415 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonNoStore<ApiErrorResponse>(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  let maxBytes: number | undefined;
  try {
    maxBytes = getServerEnv().MAX_PASTE_BYTES;
  } catch {
    return jsonNoStore<ApiErrorResponse>(
      { error: "Service configuration unavailable" },
      { status: 500 },
    );
  }

  const validation = validateCreatePastePayload(rawBody, maxBytes);
  if (!validation.success) {
    return jsonNoStore<ApiErrorResponse>(
      { error: validation.error, details: validation.details },
      { status: 400 },
    );
  }

  try {
    const effectiveExpiryNow = resolveExpiryNow(request.headers);
    const created = await createPaste(validation.data, effectiveExpiryNow);
    const origin = resolveApplicationOrigin(request);

    return jsonNoStore<CreatePasteResponse>(
      {
        id: created.id,
        url: `${origin}/p/${created.id}`,
      },
      { status: 201 },
    );
  } catch {
    return jsonNoStore<ApiErrorResponse>(
      { error: "Unable to persist paste right now" },
      { status: 503 },
    );
  }
}
