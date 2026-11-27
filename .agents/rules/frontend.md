---
trigger: glob
globs: "*.tsx, *.css"
description: Enforces PasteBeacon UI design tokens, dynamic caching rules, accessibility (WCAG 2.1 AA), and bundle discipline for React/Next.js files.
---

# Frontend & UI Rules

1. **Cache Safety:** Set `export const dynamic = "force-dynamic"` on dynamic paste viewer pages (`/p/[id]`) and disable `<Link prefetch>` on view-limited paste URLs so prefetching never consumes views silently.
2. **Bundle Discipline:** Keep P0 free of heavy editor dependencies. In P1+, lazy-load CodeMirror 6 via `next/dynamic(..., { ssr: false })`—never bundle Monaco Editor.
3. **Design Tokens:** Use semantic CSS custom properties from `docs/design/design-tokens.md` for dark/light theme parity instead of arbitrary inline hex values.
4. **WCAG 2.1 AA:** Maintain explicit `<label>` elements, `aria-describedby` error wiring, `role="alert"` on errors, `aria-live="polite"` on copy feedback, visible `:focus-visible` outlines, and `prefers-reduced-motion` support.
5. **Responsive Containment:** Prevent horizontal page scroll across `320px–1440px+` viewports; isolate horizontal scroll inside `<pre><code>` / editor containers.
