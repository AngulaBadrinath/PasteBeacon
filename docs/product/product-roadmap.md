# Product Roadmap (P0–P6)

**Version:** 0.1.0 (Foundation)  
**Policy:** Release levels are ordered by strict dependency and engineering priority. No arbitrary calendar dates or fabricated user-growth targets are invented.

---

## Phase Priority Matrix

| Release | Name | Core Theme | Hard Prerequisites | Measurable Completion Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **P0** | **Aganitha Assessment Compatibility** | Exact P0 contract, atomic persistence, safe HTML, minimal clean UI | Foundation (Prompt 01) | 100% of `REQ-F-*`, `REQ-NF-*`, `REQ-SEC-*`, `REQ-REPO-*` pass automated unit, integration, concurrency, E2E, and Vercel production smoke checks. |
| **P1** | **PasteBeacon Developer Experience** | CodeMirror 6, syntax highlighting, Markdown, raw view, theme toggle, bot-safe interstitial | P0 deployed & green | CodeMirror 6 lazy-loaded (`< 100 KB` gzipped editor chunk); language selection + auto-detect; Markdown sanitized preview; WCAG AA audit passes; zero P0 contract regressions. |
| **P2** | **Personal Workspace** | Auth, dashboard, collections, tags, search, Argon2id password locks, secret pre-scan | P1 complete | Authenticated users can CRUD/organize owned pastes, search via Postgres FTS, and lock pastes with Argon2id; anonymous P0 flow remains untouched. |
| **P3** | **Secure Sharing & Collaboration** | Opt-in WebCrypto E2EE, burn-after-reading, version history, diffs, team workspaces, audit log | P2 complete | Client-side AES-256-GCM `#key` mode verified zero-knowledge in network trace; revision diffs work; workspace RBAC enforced in service layer + DB tests. |
| **P4** | **Integration Platform** | Versioned `/api/v1` + OpenAPI, scoped PATs, CLI, webhooks, GitHub/Slack/Discord, embeds, MCP | P2 auth + P3 security | OpenAPI spec published; CLI creates/fetches pastes; signed HMAC webhooks deliver reliably; P0 `/api/pastes` contract remains 100% backward-compatible. |
| **P5** | **AI Developer Platform** | Opt-in provider-agnostic AI (explain, summarize, secret detection, format) | P4 or P2 + strict privacy gate | Zero automatic LLM calls; explicit consent modal shows exact payload; works with AI disabled (`AI_ENABLED=false`); no AI key required for app startup. |
| **P6** | **Advanced Platform** | Self-hosting bundle, SSO/SAML, admin abuse/ops dashboard, high-scale Redis read cache | P3–P5 stabilized | Reproducible Docker Compose / self-host guide; enterprise SSO tested; optional Upstash Redis cache/rate-limiter integrated behind adapter interface. |

---

## Cross-Phase Guardrails
1. **Contract Preservation:** `/api/healthz`, `POST /api/pastes`, `GET /api/pastes/:id`, and `GET /p/:id` must remain backward-compatible across P1–P6.
2. **Optional Services Stay Optional:** P1–P3 must operate fully without Redis, S3, or AI API keys configured.
3. **Traceability Gate:** Every feature promoted from roadmap to implementation must receive `REQ-*` IDs and automated test coverage before release.
