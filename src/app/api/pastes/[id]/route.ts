import { jsonNoStore } from "@/lib/http/json";
import { resolveExpiryNow } from "@/lib/time/clock";
import { getPasteForApi } from "@/services/paste";
import type { ApiErrorResponse, PasteApiResponse } from "@/types/paste";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const effectiveExpiryNow = resolveExpiryNow(request.headers);

  try {
    const paste = await getPasteForApi(id, effectiveExpiryNow);
    if (!paste) {
      return jsonNoStore<ApiErrorResponse>(
        { error: "Paste not found or no longer available" },
        { status: 404 },
      );
    }

    return jsonNoStore<PasteApiResponse>(paste, { status: 200 });
  } catch {
    return jsonNoStore<ApiErrorResponse>(
      { error: "Unable to retrieve paste right now" },
      { status: 503 },
    );
  }
}
