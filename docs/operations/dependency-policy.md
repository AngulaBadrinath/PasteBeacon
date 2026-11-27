# Dependency Policy

**Version:** 0.1.0 (Foundation)  
**Rule:** Every package added to `package.json` must solve a real requirement for the active phase, favor open-source maintenance health, and minimize bundle/cold-start weight.

---

| Package / Category | Classification | Phase | Purpose | Lock-In / Maintenance Notes |
| :--- | :--- | :--- | :--- | :--- |
| `next`, `react`, `react-dom`, `typescript` | **Mandatory P0** | P0 | Full-stack framework & strict typing | Core platform |
| `tailwindcss`, `lucide-react`, `clsx`, `tailwind-merge` | **Mandatory P0** | P0 | Minimalist workstation styling & icons | Lightweight, zero runtime bloat |
| `zod` | **Mandatory P0** | P0 | API & env runtime validation | Zero dependencies |
| `drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit` | **Mandatory P0** | P0 | Type-safe SQL + serverless Neon HTTP/pool + migrations | `drizzle-kit` in `devDependencies` |
| `nanoid` (or `node:crypto` helper) | **Mandatory P0** | P0 | CSPRNG URL-safe paste IDs | Zero-dep `node:crypto` preferred or tiny `nanoid` |
| `vitest`, `@playwright/test`, `@axe-core/playwright`, `tsx` | **Mandatory P0 (Dev)** | P0 | Unit, contract, E2E, a11y, migration script runner | Dev-only; zero production bundle impact |
| `@codemirror/*` (`view`, `state`, `commands`, `language`, `theme-one-dark`, lang packs) | **Optional P1** | P1 | Lazy-loaded code editor (~30–50 KB gz base) | Strictly dynamic-imported in P1 |
| `shiki` or Lezer highlight + `react-markdown` + `rehype-sanitize` | **Optional P1** | P1 | Syntax highlighting & XSS-safe Markdown preview | Deferred until P1 |
| `@node-rs/argon2` or `argon2` + Auth library / session crypto | **Future Roadmap** | P2 | User auth & Argon2id paste password locking | Deferred until P2 |
| `diff` / WebCrypto helpers | **Future Roadmap** | P3 | Revision diffing & client-side AES-256-GCM E2EE | WebCrypto is browser-native (zero dep) |
| `@upstash/ratelimit`, `@upstash/redis` | **Avoid Unless Justified** | P4/P6 | Distributed rate limiting & caching | Do NOT install in P0–P3 |
| AI SDKs (`@google/genai`, `openai`, `ai`) | **Avoid Unless Justified** | P5 | Opt-in AI assistance | Never install before P5 |
| Heavy ORMs (`prisma`), `monaco-editor`, paid APM agents | **Avoid** | N/A | Rejected due to cold-start/bundle bloat or cost | Replaced by Drizzle + CodeMirror 6 |
