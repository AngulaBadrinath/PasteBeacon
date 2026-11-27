# Interaction Patterns

**Version:** 0.1.0 (Foundation)

---

## 1. Creation & Submission Flow
- **Zero-Friction Focus:** On `/`, keyboard focus can move immediately into the paste editor without modal onboarding.
- **Submission Guard:** Disable the submit button while `POST /api/pastes` is in flight to prevent duplicate paste creation on double-click.
- **Shortcut (P1):** `Ctrl/Cmd + Enter` submits the create form when focus is inside the editor.
- **Error Recovery:** Never wipe form state on `4xx` or `5xx` errors; focus or announce the first validation error cleanly.

## 2. Copy, Share & View Safety
- **Copy Feedback:** Clicking `Copy Link` or `Copy Content` updates button text/icon (`Copy` -> `Copied`) for `2000ms` and announces `"Copied to clipboard"` via an `aria-live="polite"` region.
- **View-Limit Awareness:** On `Paste Creation Success`, if `max_views = 1`, display a clear helper note: *"This paste allows 1 view. Opening the link yourself may consume it depending on route settings."* (See `OQ-001` in `docs/requirements/open-questions.md`).
- **Burn-After-Reading Gate (P1/P3):** Before consuming a burn-after-reading paste in HTML mode, display a lightweight interstitial (`"Reveal Paste — this will permanently consume a view"`) so automated Slack/Discord/browser prefetchers cannot destroy the paste.

## 3. Editor Ergonomics (P1+)
- **Tab Escape Rule:** Inside CodeMirror 6, provide clear visual/screen-reader guidance (`Esc` then `Tab`, or toolbar toggle) to exit tab-indentation mode so keyboard users are never trapped.
- **Theme Persistence:** Store dark/light preference in `localStorage` + `prefers-color-scheme` fallback with an inline pre-hydration script to prevent flash of unstyled/wrong theme (FOUC).
