import { jsonNoStore } from "@/lib/http/json";
import { checkHealth } from "@/services/paste";

export const dynamic = "force-dynamic";

export async function GET() {
  const health = await checkHealth();
  return jsonNoStore(health, { status: 200 });
}
