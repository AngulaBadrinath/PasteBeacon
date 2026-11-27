# Component Inventory

**Version:** 0.1.0 (Foundation)  
**Target Directory:** `src/components/` and `src/features/`

---

## 1. Primitives (`src/components/ui/`)
Owned, accessible components built with Tailwind CSS + Radix UI primitives (only installed when needed per phase):
- `Button` (`primary`, `secondary`, `ghost`, `danger`, `sm`/`md`, loading spinner state)
- `Input` / `NumberInput` (label, helper text, error slot, `tabular-nums`)
- `Textarea` (P0 accessible monospace code input with auto-resize/min-height)
- `Badge` (neutral, cyan accent, success, warning, danger)
- `Alert` (`role="alert"` / `role="status"` inline banners)
- `Card` (`CardHeader`, `CardContent`, `CardFooter` with `1px` border tokens)
- `CopyButton` (copies string via `navigator.clipboard`, 2s check state, `aria-live` status)
- `Skeleton` (reduced-motion safe loading placeholder)
- `Dialog` / `DropdownMenu` / `Tabs` (P1–P2 via Radix primitives for WCAG keyboard traps & ARIA)

## 2. Layout Components (`src/components/layout/`)
- `AppShell` — Root page container, skip-to-content link, theme wrapper (`P0`).
- `TopNav` — Beacon logo mark, `PasteBeacon` wordmark, `+ New Paste` action (`P0`), Theme toggle (`P1`), Auth/Workspace menu (`P2`).
- `Footer` — Minimal developer footer with API status/docs links (`P0`/`P1`).

## 3. Core Paste Feature Components (`src/features/pastes/components/`)
- `PasteCreateForm` (`P0`) — Orchestrates content input, optional `ttl_seconds` & `max_views`, client pre-validation, `POST /api/pastes` submission, and inline error/success states.
- `PasteConstraintBar` (`P0`) — Accessible controls for TTL & view limits with human-readable preview (`"Expires in 60s · Max 5 views"`).
- `PasteSuccessCard` (`P0`) — Displays canonical `/p/<id>` URL, `CopyButton`, active constraints, and safe navigation link.
- `PasteViewerCard` (`P0`) — Utility header + safe escaped `<pre><code>` display + metadata badges.
- `PasteUnavailableCard` (`P0`) — Clean `404` missing/expired/exhausted view with CTA back to `/`.
- `CodeEditorLazy` (`P1`) — Dynamic `next/dynamic` (`ssr: false`) wrapper around CodeMirror 6.
- `MarkdownPreview` (`P1`) — Sanitized Markdown viewer (`rehype-sanitize` strict allowlist).
- `BurnConfirmationGate` (`P1`/`P3`) — Explicit human-click gate preventing chat unfurlers from consuming 1-view pastes.

## 4. Future Feature Components (`P2`–`P5`)
- `WorkspaceSidebar`, `CollectionTree`, `CommandSearchModal` (`P2`)
- `PasswordUnlockForm`, `E2EEDecryptBanner`, `RevisionTimeline`, `DiffViewer` (`P2`–`P3`)
- `TokenManagerTable`, `WebhookConfigForm`, `IntegrationCard` (`P4`)
- `AiConsentModal`, `AiAssistantDrawer` (`P5`)
