# PasteBeacon — Product Requirements Document (PRD)

**Version:** 0.2.0 (P0 Core Implemented)  
**Status:** P0 Core Implementation Complete (Pending live Neon PostgreSQL `DATABASE_URL` integration/deployment verification)  
**Owner:** Principal Product & Architecture Agent  
**Tagline:** *"Share snippets. Control access. Leave no clutter."*

---

## 1. Product Overview

PasteBeacon is a developer-first platform for creating, organizing, protecting, sharing, and collaborating around code snippets, logs, and technical text.

It follows a **two-horizon strategy**:
1. **P0 (Aganitha Assessment Compatibility — Immutable First Priority):** A rock-solid, serverless-ready, PostgreSQL-backed Pastebin-Lite implementation passing every functional, API contract, atomic concurrency, deterministic clock (`TEST_MODE=1`), security, and repository check.
2. **P1–P6 (PasteBeacon Developer Platform):** Progressive modular expansion into a CodeMirror 6 workstation, personal workspace (collections, tags, search), honest dual-mode privacy (Argon2id passwords + opt-in client-side WebCrypto E2EE), version history/diffs, versioned API/CLI/IDE/MCP ecosystem, and privacy-first opt-in AI assistance.

---

## 2. Core Design Principles (Non-Negotiable)

1. Product quality over feature quantity.
2. Security and privacy by design (zero fabricated cryptography claims).
3. API-first architecture.
4. Exceptional developer experience.
5. Clean, maintainable modular-monolith engineering.
6. Accessibility (WCAG 2.1 AA) and responsive design.
7. Minimal recurring operational cost (zero-cost free-tier baseline for P0–P2).
8. Comprehensive automated testing and full requirement traceability.

---

## 3. Scope Partitioning

### 3.1 P0 Scope (Mandatory Assessment Baseline)
Authoritative specification: [assignment-requirements.md](file:///c:/PasteBeacon/docs/requirements/assignment-requirements.md).
- Create text pastes (`POST /api/pastes`) with optional `ttl_seconds` (`>= 1`) and `max_views` (`>= 1`).
- Receive canonical share URL (`https://<domain>/p/<id>`).
- Fetch paste via JSON API (`GET /api/pastes/:id`), decrementing remaining views atomically.
- View paste safely via HTML (`GET /p/:id`) with zero script execution (XSS-safe).
- Health check (`GET /api/healthz`) verifying live database connectivity.
- First-constraint-wins availability semantics (TTL or view limit).
- Deterministic expiry testing (`TEST_MODE=1` + `x-test-now-ms` header for expiry logic only).
- Durable serverless persistence (Neon PostgreSQL + Drizzle ORM) with automatic zero-shell schema provisioning.
- Minimum professional UI for creating, sharing, viewing, and displaying clear validation/404 states.

### 3.2 Post-P0 Scope (Strictly Deferred Until P0 Verification Passes)
- **P1:** CodeMirror 6 lazy-loaded editor, Shiki/Lezer syntax highlighting, language selector/auto-detection, Markdown preview, raw endpoint, copy/download, bot-safe burn/view-limit interstitial, light/dark theme toggle.
- **P2:** Authentication, personal dashboard, folders/collections, tags, PostgreSQL FTS search, Argon2id password-protected pastes, secret-leak warning.
- **P3:** Opt-in client-side WebCrypto AES-256-GCM `#key` E2EE, burn-after-reading, version history & diffs, shared workspaces, audit events.
- **P4:** OpenAPI v1 REST API, scoped PATs, CLI, browser extension, GitHub/GitLab/Slack/Discord webhooks, embed widgets, MCP server adapter.
- **P5:** Opt-in provider-agnostic AI assistance (explain, summarize, secret-scan, format) with explicit data-transmission consent.
- **P6:** Self-hosting Docker/Helm bundle, SSO/SAML, enterprise admin/abuse dashboards, high-scale read caching.

---

## 4. Module Architecture Summary

- **Core Paste Engine (`P0`):** Paste CRUD, TTL & atomic view-limit state machine, ID generation, content validation.
- **Advanced Editor (`P1`):** Modular CodeMirror 6 wrapper, language packs, Markdown preview.
- **Privacy & Access Control (`P2`–`P3`):** Visibility tiers, Argon2id locks, revocable links, optional client-side WebCrypto E2EE.
- **Personal Workspace (`P2`):** Auth sessions, collections, tags, search, archive/trash.
- **Versioning & Collaboration (`P3`):** Append-only `paste_versions`, unified/split diffs, comments, workspace RBAC.
- **Integrations Ecosystem (`P4`):** Versioned API, PATs, webhooks, CLI, IDE/chat/MCP adapters.
- **AI Developer Assistance (`P5`):** Provider-independent interface, mandatory user confirmation & secret scan before transmission.
- **Admin & Operations (`P6`):** Rate limiting, retention cleanup, observability, abuse handling.

---

## 5. Success Criteria for Foundation Phase (Prompt 01)

Prompt 01 delivers complete product, research, architecture, design, security, testing, operations, governance (ADRs), and Antigravity agent/skill/rule setup—with **zero** premature application code or credentials committed.
