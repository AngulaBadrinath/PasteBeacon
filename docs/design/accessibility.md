# Accessibility Specification (WCAG 2.1 Level AA)

**Version:** 0.1.0 (Foundation)

---

## 1. Core Standards
PasteBeacon targets **WCAG 2.1 Level AA** across all P0–P6 screens.

### 1.1 Contrast & Color Independence
- Body text (`#F1F5F9` on `#0B0E14` / `#161D2E` in dark mode; `#0F172A` on `#F8FAFC` / `#FFFFFF` in light mode) maintains >= `4.5:1` contrast (`>= 7:1` targeted for primary text).
- Primary CTA button text (`#080B10` on `#22D3EE` in dark mode; `#FFFFFF` on `#0891B2` in light mode) meets >= `4.5:1` contrast.
- Status badges, validation errors, and future diff lines (`+`/`-`) always combine color with explicit text labels and icons.

### 1.2 Keyboard Navigation & Focus Management
- **Skip Link:** First focusable element on every page is `"Skip to main content"` linking to `#main-content`.
- **Visible Focus:** Every interactive element uses `:focus-visible` with a `2px` high-contrast ring (`var(--accent-primary)`) and `2px` offset.
- **Logical Tab Order:** Top nav -> Editor -> Constraints (`ttl_seconds`, `max_views`) -> Submit button -> Success/Error output.
- **No Keyboard Traps:** Native HTML inputs in P0; CodeMirror 6 in P1 configured with accessible keymap escape (`Esc` to exit editor focus).

### 1.3 Forms, Semantics & Screen Readers
- One `<h1>` per page (`Create a Paste`, `Paste <id>`, `Paste Unavailable`).
- Every form control has an explicit `<label htmlFor="...">` and `aria-describedby` for constraint hints and inline errors.
- Dynamic states use `role="alert"` for form/API errors and `aria-live="polite"` for copy confirmations.
- Code viewer wraps content inside semantic `<pre><code>` with accessible label (`aria-label="Paste content"`).

### 1.4 Automated & Manual Verification Gate
- Run `@axe-core/playwright` checks on `/`, `/p/[id]`, and `404` states in CI (`tests/e2e/`).
- Perform manual keyboard-only tab walkthrough before every phase release.
