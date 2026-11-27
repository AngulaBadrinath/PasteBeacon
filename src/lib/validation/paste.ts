import { z } from "zod";

// Upper bound ~100 years in seconds to prevent PostgreSQL/JS Date timestamp overflow
export const MAX_TTL_SECONDS = 3_153_600_000;
// PostgreSQL signed 32-bit integer maximum
export const MAX_VIEWS_LIMIT = 2_147_483_647;

export const createPasteSchema = z.object({
  content: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "content is required"
          : "content must be a string",
    })
    .refine((value) => value.trim().length > 0, {
      message: "content must not be empty or whitespace-only",
    })
    .refine((value) => !value.includes("\u0000"), {
      message: "content must not contain null bytes",
    }),
  ttl_seconds: z
    .number({
      error: "ttl_seconds must be an integer >= 1",
    })
    .int("ttl_seconds must be an integer >= 1")
    .min(1, "ttl_seconds must be an integer >= 1")
    .max(MAX_TTL_SECONDS, `ttl_seconds must be <= ${MAX_TTL_SECONDS}`)
    .optional(),
  max_views: z
    .number({
      error: "max_views must be an integer >= 1",
    })
    .int("max_views must be an integer >= 1")
    .min(1, "max_views must be an integer >= 1")
    .max(MAX_VIEWS_LIMIT, `max_views must be <= ${MAX_VIEWS_LIMIT}`)
    .optional(),
});

export type ValidatedCreatePasteInput = z.infer<typeof createPasteSchema>;

export function validateCreatePastePayload(
  input: unknown,
  maxBytes?: number,
):
  | { success: true; data: ValidatedCreatePasteInput }
  | { success: false; error: string; details: string[] } {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return {
      success: false,
      error: "Validation failed",
      details: ["Request body must be a JSON object"],
    };
  }

  const parsed = createPasteSchema.safeParse(input);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => issue.message);
    return {
      success: false,
      error: details[0] ?? "Validation failed",
      details,
    };
  }

  if (maxBytes !== undefined) {
    const byteLength = Buffer.byteLength(parsed.data.content, "utf8");
    if (byteLength > maxBytes) {
      return {
        success: false,
        error: `content exceeds configured maximum of ${maxBytes} bytes`,
        details: [`content exceeds configured maximum of ${maxBytes} bytes`],
      };
    }
  }

  return { success: true, data: parsed.data };
}
