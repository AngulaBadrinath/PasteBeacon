import { pingDatabase } from "@/db";
import type { HealthCheckResponse } from "@/types/paste";

export interface HealthDependencies {
  checkDatabase: () => Promise<boolean>;
}

const defaultDependencies: HealthDependencies = {
  checkDatabase: () => pingDatabase(),
};

/**
 * Checks whether the persistence layer is reachable.
 * Never throws or exposes database credentials / internal error strings.
 */
export async function checkHealth(
  deps: HealthDependencies = defaultDependencies,
): Promise<HealthCheckResponse> {
  try {
    const ok = await deps.checkDatabase();
    return { ok: Boolean(ok) };
  } catch {
    return { ok: false };
  }
}
