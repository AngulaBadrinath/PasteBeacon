---
trigger: glob
globs: "*.ts, *.tsx"
description: Strict TypeScript, runtime Zod validation, and explicit error-handling standards for PasteBeacon.
---

# TypeScript & Validation Rules

1. **Strict Compiler:** Maintain `"strict": true` and `"noUncheckedIndexedAccess": true` in `tsconfig.json`. Never weaken compiler strictness or add `// @ts-ignore` / `any` shortcuts.
2. **Validate Untrusted Input:** Parse and validate all HTTP request bodies, headers (`x-test-now-ms`), path parameters, and environment variables with Zod at the boundary.
3. **Explicit Error Handling:** Catch JSON parse errors, validation errors, and persistence failures explicitly; return structured JSON errors with accurate HTTP status codes (`400`, `404`, `503`) rather than unhandled exceptions.
4. **No Hardcoded Localhost:** Never commit hardcoded `http://localhost` or `https://localhost` absolute URLs in source or config; derive origins dynamically from env/request headers.
5. **Clean Diffs:** Inspect actual diffs before reporting completion; avoid duplicating logic across route handlers or components.
