# Integration Provider Matrix & Dependencies

**Version:** 0.1.0 (Foundation)

---

| Integration | Phase | Mechanism | Auth Model | Data Transmitted | Cost Implications | Risk / Dependency Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Terminal CLI (`pb`)** | P4 | Node/TS or Go CLI calling `/api/v1` | Scoped PAT (`Authorization: Bearer`) | Snippet text, TTL, max_views | `$0` (OSS) | Thin HTTP client; zero server coupling. |
| **Browser Extension** | P4 | WebExtension calling `/api/v1` | Scoped PAT / OAuth PKCE | Selected page/code snippet | `$0` (Store dev fee optional) | Strict CSP & least-privilege permissions. |
| **VS Code Extension** | P4 | Editor command palette -> `/api/v1` | Scoped PAT in VS Code SecretStorage | Active editor selection + language | `$0` | Easy migration if API is OpenAPI-typed. |
| **GitHub / GitLab** | P4 | Import/export Gist & Snippet via REST | OAuth App (user-authorized) | Selected snippet content | `$0` (GitHub/GitLab APIs) | Respect rate limits (`SRC-03`); never auto-sync private pastes. |
| **Slack / Discord / Teams** | P4 | Slash commands & signed webhooks | OAuth bot token / Webhook URL + HMAC | Explicit share links / summaries (never secret plaintext) | `$0` base | Guard burn-after-reading links from chat unfurl bots (`OPP-04`). |
| **n8n / Automation** | P4 | Generic REST + HMAC webhooks | Scoped PAT + Webhook secret | Event metadata / API payloads | `$0` | Uses standard OpenAPI + webhook contracts. |
| **MCP Server** | P4 | MCP tools wrapping `/api/v1` | Scoped PAT | User-requested paste CRUD | `$0` | Honors workspace RBAC & token scopes. |
| **AI Providers (Gemini / OpenAI / Anthropic / Local Ollama)** | P5 | Server adapter or user BYOK | Env API key or user-supplied key | **Only** explicitly user-approved snippet | Pay-per-token or `$0` BYOK/Ollama | Must check provider zero-data-retention policies; strictly disabled if unconfigured (`ADR-0011`). |
