import {
  consumePasteViewAtomically,
  findAvailablePasteWithoutConsuming,
  insertPasteRecord,
  type InsertPasteParams,
} from "@/db/repositories/paste-repository";
import {
  generatePasteId,
  isUniqueViolationError,
  isValidPasteIdFormat,
} from "@/lib/id";
import { computeExpiresAt, getActualNow } from "@/lib/time/clock";
import type { ValidatedCreatePasteInput } from "@/lib/validation/paste";
import type { PasteApiResponse } from "@/types/paste";
import type { AtomicPasteRecord } from "./atomic-consumption";

const MAX_ID_COLLISION_ATTEMPTS = 5;

export interface PasteServiceDependencies {
  insertPaste: (params: InsertPasteParams) => Promise<void>;
  consumeView: (
    pasteId: string,
    effectiveNow: Date,
  ) => Promise<AtomicPasteRecord | null>;
  findAvailable: (
    pasteId: string,
    effectiveNow: Date,
  ) => Promise<AtomicPasteRecord | null>;
  generateId: () => string;
  getActualNow: () => Date;
}

const defaultDependencies: PasteServiceDependencies = {
  insertPaste: insertPasteRecord,
  consumeView: consumePasteViewAtomically,
  findAvailable: findAvailablePasteWithoutConsuming,
  generateId: () => generatePasteId(),
  getActualNow,
};

export interface CreatePasteServiceResult {
  id: string;
  expiresAt: Date | null;
  maxViews: number | null;
}

export async function createPaste(
  input: ValidatedCreatePasteInput,
  effectiveExpiryNow: Date,
  deps: PasteServiceDependencies = defaultDependencies,
): Promise<CreatePasteServiceResult> {
  const expiresAt = computeExpiresAt(input.ttl_seconds, effectiveExpiryNow);
  const maxViews = input.max_views ?? null;
  const remainingViews = maxViews;

  for (let attempt = 1; attempt <= MAX_ID_COLLISION_ATTEMPTS; attempt += 1) {
    const id = deps.generateId();
    const actualNow = deps.getActualNow();

    try {
      await deps.insertPaste({
        id,
        content: input.content,
        ttlSeconds: input.ttl_seconds ?? null,
        maxViews,
        remainingViews,
        expiresAt,
        createdAt: actualNow,
        updatedAt: actualNow,
      });

      return { id, expiresAt, maxViews };
    } catch (error: unknown) {
      if (isUniqueViolationError(error) && attempt < MAX_ID_COLLISION_ATTEMPTS) {
        continue;
      }
      throw error;
    }
  }

  throw new Error("Failed to allocate a unique paste identifier.");
}

export async function getPasteForApi(
  pasteId: string,
  effectiveExpiryNow: Date,
  deps: PasteServiceDependencies = defaultDependencies,
): Promise<PasteApiResponse | null> {
  if (!isValidPasteIdFormat(pasteId)) {
    return null;
  }

  const record = await deps.consumeView(pasteId, effectiveExpiryNow);
  if (!record) {
    return null;
  }

  return {
    content: record.content,
    remaining_views: record.remainingViews,
    expires_at: record.expiresAt ? record.expiresAt.toISOString() : null,
  };
}

export async function getPasteForHtmlView(
  pasteId: string,
  effectiveExpiryNow: Date,
  deps: PasteServiceDependencies = defaultDependencies,
): Promise<AtomicPasteRecord | null> {
  if (!isValidPasteIdFormat(pasteId)) {
    return null;
  }

  return deps.findAvailable(pasteId, effectiveExpiryNow);
}
