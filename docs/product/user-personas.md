# User Personas

**Version:** 0.1.0 (Foundation)

---

## Persona 1: Maya — Full-Stack / Backend Engineer (Primary P0–P1 User)
- **Context:** Debugs production incidents, shares stack traces, SQL queries, and JSON payloads with teammates over Slack or GitHub PRs.
- **Pain Points:** Pastebin.com is cluttered with ads and caps private/unlisted pastes; GitHub Gists live forever unless manually deleted; Slack wraps long logs awkwardly.
- **Needs:** Instant paste creation without forced sign-up, exact TTL (`10m`, `1h`), `max_views` for sensitive config snippets, crisp monospace rendering, one-click copy/raw link.

## Persona 2: Arjun — Security-Conscious DevOps / SRE (Primary P2–P3 User)
- **Context:** Hands off temporary `.env` bootstrap tokens, recovery instructions, or incident postmortem snippets across small teams.
- **Pain Points:** Needs confidence that one-time secrets truly expire after 1 view even under Slack/Teams link-preview bots, and wants verifiable password or zero-knowledge encryption for sensitive payloads.
- **Needs:** Burn-after-reading confirmation gate, Argon2id password locks, opt-in browser AES-GCM E2EE, revocable links, and audit visibility.

## Persona 3: Elena — Developer Tooling / Automation Builder (Primary P4 User)
- **Context:** Automates CI failure log uploads, PR diagnostic summaries, and IDE snippet sharing across VS Code, terminal CLIs, and n8n/webhooks.
- **Pain Points:** Legacy pastebin APIs use form-encoded keys without scopes; needs clean JSON REST endpoints, OpenAPI schemas, scoped API tokens, and `curl`/CLI piping.
- **Needs:** Scoped PATs, predictable JSON error schemas, webhook callbacks, and MCP tool compatibility.

## Persona 4: Evaluator / Automated Grader (Authoritative P0 Stakeholder)
- **Context:** Executes deterministic black-box HTTP and browser checks against the deployed Vercel URL (`TEST_MODE=1`, concurrency tests, XSS payloads, repository hygiene checks).
- **Needs:** Exact adherence to `/api/healthz`, `POST /api/pastes`, `GET /api/pastes/:id`, `GET /p/:id`, zero-shell startup, and clear documentation.
