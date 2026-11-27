# Navigation & Information Architecture

**Version:** 0.1.0 (Foundation)

---

## 1. Route Map (P0 vs. Roadmap)

### P0 Routes (Authoritative Baseline)
- `/` — Landing / Create Paste (anonymous instant creation + inline success card)
- `/p/[id]` — HTML Paste Viewer (`200` safe rendered paste, or `404` Unavailable)
- `/api/healthz` — JSON Persistence Health Check
- `/api/pastes` — `POST` Create Paste JSON API
- `/api/pastes/[id]` — `GET` Fetch Paste JSON API (atomic view decrement)

### P1–P6 Routes (Future Expansion)
- `/p/[id]/raw` — Plain-text raw endpoint (`P1`)
- `/p/[id]/history` & `/p/[id]/diff` — Revisions & diffs (`P3`)
- `/dashboard`, `/library`, `/collections/[id]`, `/search` — Personal Workspace (`P2`)
- `/w/[slug]` — Team Workspaces (`P3`)
- `/settings`, `/settings/tokens`, `/integrations` — Account, PATs, Integrations (`P2`/`P4`)
- `/api/v1/*` — Versioned OpenAPI Ecosystem (`P4`)
- `/admin` — Operational & Abuse Console (`P6`)

---

## 2. Navigation Hierarchy

- **P0 Top Bar (Minimalist):**
  - Left: `PasteBeacon` brand link (`/`).
  - Right: `New Paste` link/reset button (`/`).
- **P1 Additions:** Theme toggle (`Dark` / `Light`), `API Docs` / `Raw` contextual action inside viewer header.
- **P2+ Authenticated Chrome:** Left collapsible workspace rail (`Dashboard`, `Library`, `Collections`, `Shared Workspaces`) + `Cmd+K` global command/search trigger + user avatar menu (`Settings`, `API Tokens`, `Sign Out`).
- **Rule:** Unauthenticated anonymous users on `/` or `/p/[id]` must NEVER see cluttered workspace sidebars or forced login banners.
