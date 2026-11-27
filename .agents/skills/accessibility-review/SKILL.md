---
name: accessibility-review
description: Audits PasteBeacon UI screens for WCAG 2.1 Level AA compliance using keyboard navigation checks and @axe-core/playwright. Use when building or reviewing frontend pages and components.
---

# Accessibility Review

## Purpose
Ensure all users—including keyboard-only and screen-reader users—can create, copy, and read pastes effortlessly (`docs/design/accessibility.md`).

## When to Invoke
- After implementing or modifying any page or interactive component in `src/app/` or `src/components/`.
- During Release Gate 1 quality sign-off.

## Inputs Required
- Built UI routes and [accessibility.md](../../../docs/design/accessibility.md).

## Step-by-Step Workflow
1. Run `@axe-core/playwright` across `/`, `/p/[id]`, and `404` states in both dark and light themes.
2. Verify single `<h1>` per page, explicit `<label>` associations, `aria-describedby` error links, `role="alert"` on errors, and `aria-live="polite"` on clipboard copy.
3. Walk through every interactive element with `Tab` / `Shift+Tab` / `Enter` / `Esc` ensuring visible `:focus-visible` outlines and zero keyboard traps (especially inside P1 CodeMirror 6).
4. Verify contrast ratios (`>= 4.5:1` text) and `44×44px` mobile touch targets.

## Verification Checklist
- [ ] Zero `critical` or `serious` axe-core violations.
- [ ] Full create-to-view flow achievable keyboard-only.

## Failure Conditions
- Unlabeled inputs, invisible focus states, color-only error/status badges, or CodeMirror tab traps.

## Expected Output
Accessibility audit summary with zero unresolved WCAG AA blockers.
