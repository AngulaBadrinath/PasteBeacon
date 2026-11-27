# Future API Roadmap (`/api/v1/*`, P4+)

**Version:** 0.1.0 (Foundation)

---

## Planned Endpoints (Strictly Post-P0)

| Domain | Endpoints | Auth & Scope | Phase |
| :--- | :--- | :--- | :--- |
| **Pastes v1** | `POST /api/v1/pastes`, `GET /api/v1/pastes/:id`, `PATCH /api/v1/pastes/:id`, `DELETE /api/v1/pastes/:id`, `GET /api/v1/pastes/:id/raw` | Optional for public create; PAT/Session required for owned update/delete | P1 / P2 / P4 |
| **Library & Search** | `GET /api/v1/me/pastes`, `GET /api/v1/search?q=...` | Session / `pastes:read` | P2 / P4 |
| **Collections & Tags** | `CRUD /api/v1/collections`, `POST /api/v1/pastes/:id/tags` | Session / `collections:write` | P2 / P4 |
| **Versions & Diffs** | `GET /api/v1/pastes/:id/versions`, `POST /api/v1/pastes/:id/restore/:ver` | Owner / Workspace Editor | P3 / P4 |
| **Access & Sharing** | `POST /api/v1/pastes/:id/unlock`, `POST /api/v1/pastes/:id/share-links`, `DELETE /api/v1/share-links/:linkId` | Password challenge / Owner | P2 / P3 |
| **API Tokens** | `GET/POST/DELETE /api/v1/tokens` | Interactive Session only | P4 |
| **Webhooks** | `CRUD /api/v1/webhooks`, `POST /api/v1/webhooks/:id/test` | Workspace Admin / `webhooks:manage` | P4 |
| **AI Assist (Opt-in)** | `POST /api/v1/ai/assist` (actions: `explain`, `summarize`, `format`, `secret-scan`) | Explicit `user_consented: true` + `AI_ENABLED=true` | P5 |

## OpenAPI Evaluation
- Generate OpenAPI 3.1 JSON (`/api/v1/openapi.json`) directly from Zod schemas so TypeScript types, runtime validation, API docs, CLI types, and MCP tool schemas share one source of truth.
