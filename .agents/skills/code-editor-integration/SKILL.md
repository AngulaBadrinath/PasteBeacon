---
name: code-editor-integration
description: Integrates lazy-loaded CodeMirror 6 editing, syntax themes, language detection, and mobile/keyboard ergonomics in P1+ without bloating P0 bundles. Use when building the enhanced editor.
---

# Code Editor Integration

## Purpose
Deliver a fast, accessible, mobile-friendly CodeMirror 6 workstation in P1+ while keeping initial bundle size minimal (`ADR-0008`).

## When to Invoke
- Upgrading from P0 `<textarea>` to CodeMirror 6 in P1 (`Phase 5`).
- Adding language grammars, editor themes, or Markdown preview toggles.

## Inputs Required
- [technical-benchmark.md](../../../docs/research/technical-benchmark.md), [design-system.md](../../../docs/design/design-system.md), and [ADR-0008](../../../docs/decisions/ADR-0008-frontend-editor-architecture.md).

## Step-by-Step Workflow
1. Do NOT install or load CodeMirror 6 during P0.
2. In P1, wrap CodeMirror 6 inside a client component loaded via `next/dynamic(..., { ssr: false })` with a seamless plain-textarea/skeleton fallback.
3. Lazy-load individual `@codemirror/lang-*` packages on demand instead of bundling every language upfront.
4. Bind PasteBeacon dark/light CSS variables (`docs/design/design-tokens.md`) to the CodeMirror theme.
5. Provide an `Esc` keyboard escape shortcut and clear visual hint so keyboard-only users are never trapped by `Tab` indentation.

## Verification Checklist
- [ ] Initial route bundle stays lean; editor chunk loads dynamically.
- [ ] Mobile touch selection and virtual keyboard work without viewport clipping.
- [ ] Keyboard escape (`Esc` -> `Tab`) passes manual & Playwright accessibility checks.

## Failure Conditions
- Introducing Monaco Editor (`1.5–2 MB+`) or bundling CodeMirror into P0 SSR routes prematurely.

## Expected Output
Modular `CodeEditorLazy` component with passing E2E, mobile, and bundle-size checks.
