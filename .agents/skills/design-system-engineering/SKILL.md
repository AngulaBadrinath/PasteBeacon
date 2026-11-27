---
name: design-system-engineering
description: Applies PasteBeacon's semantic dark/light design tokens, typography hierarchy, component anatomy, and responsive layout rules. Use when creating or styling UI components and pages.
---

# Design System Engineering

## Purpose
Ensure every PasteBeacon UI component adheres to [brand-guidelines.md](../../../docs/brand/brand-guidelines.md), [design-system.md](../../../docs/design/design-system.md), and [design-tokens.md](../../../docs/design/design-tokens.md).

## When to Invoke
- Creating or updating components in `src/components/` or pages in `src/app/`.
- Reviewing visual hierarchy, dark/light theme parity, or responsive layouts.

## Inputs Required
- Target screen spec (`docs/design/screen-specifications.md`) and design token definitions.

## Step-by-Step Workflow
1. Map all colors, borders, typography, and spacing exclusively to PasteBeacon CSS custom properties (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--accent-primary`, etc.) rather than ad-hoc hex literals.
2. Keep the code editor/viewer dominant (>= 70% fold focus) with compact monospace metadata headers.
3. Implement all required states: empty, loading, validation error (`role="alert"`), success, and `404` unavailable.
4. Verify dark/light polarity, `prefers-reduced-motion: reduce`, and mobile-to-desktop breakpoints (`320px` to `1280px+`).

## Verification Checklist
- [ ] Zero hardcoded off-palette colors or page-level horizontal scroll.
- [ ] All states (loading/error/empty/success) explicitly handled.
- [ ] Copy actions include `2000ms` visual confirmation and `aria-live` announcement.

## Failure Conditions
- Copying third-party UI layouts verbatim, adding marketing clutter, or relying on color alone for status.

## Expected Output
Consistent, token-driven UI components matching `docs/design/*` specifications.
