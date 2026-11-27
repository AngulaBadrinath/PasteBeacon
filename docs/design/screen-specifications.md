# Screen Specifications (Foundational & Roadmap)

**Version:** 0.1.0 (Foundation)  
**Design Boundary:** Textual specifications only; no UI implementation during Prompt 01.

---

## Part A — Foundational Screens (P0–P1)

### Screen 1: Landing / Create Paste (`/`) — *P0 Mandatory*
- **User Goal:** Paste arbitrary text/code, optionally configure TTL and max views, and generate a shareable link in seconds.
- **Information Hierarchy:** (1) Primary content editor (`<textarea>` in P0), (2) Optional constraints (`TTL in seconds`, `Max views`), (3) Primary `Create Paste` CTA, (4) Validation/error banner or success card.
- **Layout:** Centered single-column workstation (`max-w-4xl`), sticky/clean top navbar, full-width code box (`min-h-[340px]`), horizontal constraint bar below editor (stacks vertically on `< 640px`).
- **Components:** `TopNavbar`, `PasteContentInput`, `ConstraintControls` (`ttl_seconds` number input + optional quick-preset chips in P1, `max_views` number input), `SubmitButton`, `FormErrorAlert`, `PasteSuccessBanner`.
- **States:**
  - *Empty:* Placeholder prompt, `Create Paste` disabled or triggers clear client/server empty-content validation message.
  - *Loading:* Button shows spinner + `Creating...`, inputs locked to prevent double-submit.
  - *Error (`4xx`/`5xx`):* Accessible `role="alert"` banner listing exact error without losing user text.
  - *Success (`2xx`):* Renders Screen 3 (`Paste Creation Success`) inline or via clean state transition with copyable URL.
- **Accessibility:** Explicit `<label>` for textarea, TTL, and max views; `aria-describedby` linking validation errors; full keyboard submit.

### Screen 2: Advanced Editor (`/`, Enhanced) — *P1*
- **User Goal:** Edit multi-line code or Markdown with syntax highlighting, indentation, search, wrap toggle, and theme selection.
- **Layout:** Replaces plain `<textarea>` via dynamic `import()` of CodeMirror 6 wrapper; adds editor utility bar (`Language`, `Wrap`, `Theme`, `Preview` for Markdown, `Tab Size`).
- **States:** Fallback skeleton/plain textarea during lazy-load (`< 100ms`), read/write toggle, large-content warning if near payload cap.
- **Accessibility:** CodeMirror 6 native ARIA `textbox` semantics, `Esc` focus escape hint so keyboard users are never trapped by `Tab` indentation.

### Screen 3: Paste Creation Success (Inline Result / `/p/[id]` Link Card) — *P0 Mandatory*
- **User Goal:** Copy and distribute the share URL immediately or open/verify the created paste.
- **Information Hierarchy:** (1) Shareable URL in read-only monospace field + `Copy Link` button, (2) Active constraint badges (`Expires at ...` / `Max X views`), (3) `View Paste` link + `Create New Paste` reset action.
- **States:** `Copied!` feedback for 2s with `aria-live="polite"`; clear distinction between URL copy and opening `/p/:id` (so user doesn't accidentally burn a `max_views = 1` paste before sharing if HTML views count!).

### Screen 4: Paste Viewer (`/p/[id]`) — *P0 Mandatory*
- **User Goal:** Safely read shared text/code, see remaining limits, and copy/download content.
- **Information Hierarchy:** (1) Metadata utility bar (paste ID, `remaining_views` badge if limited, `expires_at` badge if TTL set, `Copy Content` button; `Raw` & `Download` in P1), (2) Escaped monospace `<pre><code>` container (syntax-highlighted safely in P1).
- **Layout:** Centered `max-w-5xl` elevated code card with horizontal scroll inside `<pre>` only (`overflow-x-auto`).
- **Security & States:** Content rendered strictly as React text node / escaped HTML—zero `dangerouslySetInnerHTML` on untrusted text. Loading skeleton (if client-fetched), `200` view, or `404` Screen 6.

### Screen 5: Raw Paste View (`/p/[id]/raw` or `/raw/[id]`) — *P1*
- **User Goal:** Retrieve unformatted `text/plain; charset=utf-8` output for `curl`, `wget`, or browser raw inspection.
- **Security Rules:** `X-Content-Type-Options: nosniff`, `Content-Security-Policy: sandbox` / `default-src 'none'`, blocked on client-side E2EE or password-locked pastes.

### Screen 6: Unavailable / Expired Paste (`/p/[id]` HTTP 404) — *P0 Mandatory*
- **User Goal:** Understand immediately why a link cannot be viewed (missing, expired by TTL, or view limit reached) without leaking internal details.
- **Layout:** Centered `404` status card with Beacon icon, clear headline (`Paste Unavailable`), concise explanation (`This paste does not exist, has expired, or has reached its view limit.`), and primary `Create a New Paste` CTA (`/`).
- **Accessibility:** Semantic `<h1>`, proper HTTP `404` status code, clean focus order.

### Screen 7: Validation & Service Errors (Inline `4xx` / Error Boundary `5xx`) — *P0 Mandatory*
- **User Goal:** Recover smoothly from malformed input (`ttl_seconds < 1`, empty content) or transient DB/network errors.
- **States:** Field-level error text + `role="alert"` summary for `4xx`; friendly `Service Temporarily Unavailable` card with `Retry` button for unexpected `5xx` (never displaying raw stack traces or DB credentials).

---

## Part B — Roadmap Screens (P2–P6)

| # | Screen | Phase | User Goal | Key Layout & Components | Key States & A11y |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 8 | **User Dashboard** (`/dashboard`) | P2 | Manage recent pastes, quotas, quick-create | Top nav + quick stats strip + recent paste table/cards | Empty onboarding state, loading skeletons, keyboard row actions |
| 9 | **Personal Snippet Library** (`/library`) | P2 | Browse, filter, bulk-archive/delete owned pastes | Filter sidebar (visibility, language, status) + sortable list | Multi-select toolbar, delete confirmation modal, pagination |
| 10 | **Collection Explorer** (`/collections/[id]`) | P2 | Group related snippets into folders/collections | Tree/folder breadcrumb + ordered snippet list | Empty folder state, drag/reorder accessible alternative buttons |
| 11 | **Search Experience** (`/search` & `Cmd+K`) | P2 | Find snippets fast by title, tag, or body text | Command palette modal + full results view with snippet match highlights | Debounced search, `aria-live` result count, keyboard up/down selection |
| 12 | **Version History** (`/p/[id]/history`) | P3 | Inspect revision timeline and restore prior versions | Vertical commit/revision timeline + metadata per version | Empty single-version state, restore confirmation dialog |
| 13 | **Diff Viewer** (`/p/[id]/diff`) | P3 | Compare two paste revisions side-by-side or unified | Dual-pane or unified monospace diff with `+`/`-` icons (not color-only) | Unified fallback on mobile `< 768px`, high-contrast diff markers |
| 14 | **Workspace Dashboard** (`/w/[slug]`) | P3 | Team shared snippets, members, RBAC, audit feed | Team switcher + shared library + member role table | Role badges (`Owner`/`Editor`/`Viewer`), read-only enforcement |
| 15 | **Integration Directory** (`/integrations`) | P4 | Connect GitHub, GitLab, Slack, Discord, webhooks | Card grid with connection status + setup drawers | Connected/disconnected/error badges, OAuth consent flow |
| 16 | **API Token Management** (`/settings/tokens`) | P4 | Create, scope, rotate, and revoke PATs | Token table (prefix, scopes, last used, expiry) + create modal | One-time secret reveal banner on creation, instant revoke confirm |
| 17 | **User Settings** (`/settings`) | P2 | Configure theme, editor font/tab preferences, account | Tabbed settings form (`Profile`, `Editor`, `Security`, `AI Privacy`) | Unsaved changes guard, clear save confirmation toast |
| 18 | **AI Assistant Drawer** (Overlay on Viewer/Editor) | P5 | Opt-in explain, summarize, secret-check, format | Right-hand collapsible drawer + mandatory transmission preview card | Disabled state when `AI_ENABLED=false`, explicit consent click before send |
| 19 | **Admin / Operations Dashboard** (`/admin`) | P6 | Monitor platform health, abuse queues, storage | Metrics cards + rate-limit/abuse table (metadata only, no private plaintext) | Strict admin RBAC guard, privacy-redacted identifiers |
