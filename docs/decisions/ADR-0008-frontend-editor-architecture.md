# ADR-0008: Frontend Editor Architecture

**Status:** Proposed (Active for P0 Foundation)  
**Date:** 2026-11-27  
**Owner:** Frontend & Developer Experience Engineer

## Context
PasteBeacon needs fast, zero-bloat P0 creation/viewing (`REQ-F-014`) while scaling to a full syntax-highlighted developer editor in P1 (`docs/research/technical-benchmark.md`).

## Decision
1. **P0:** Use a styled, accessible native `<textarea>` (create) and `<pre><code>` (view) with zero third-party editor bundle overhead.
2. **P1:** Adopt **CodeMirror 6** loaded dynamically via `next/dynamic(..., { ssr: false })` with per-language lazy imports. Reject Monaco Editor.

## Alternatives Considered
- **Monaco Editor:** ~1.5–2.0 MB+ gzipped, complex web-worker bundling in Next.js, poor mobile touch/selection support (`SRC-13`).
- **CodeMirror 6 from Day 1 (P0):** Unnecessary dependency weight for P0 assessment scope where plain text creation/viewing is evaluated.

## Consequences & Trade-Offs
- **Positive:** P0 ships minimal JS; P1 adds ~30–50 KB gz modular editor with first-class mobile touch and WCAG accessibility (`SRC-12`).
- **Trade-Off:** Out-of-the-box TypeScript LSP diagnostics are absent (acceptable for a snippet platform).

## Security & Operational Implications
- Zero external CDN script loading for editor assets; all bundles served same-origin under strict CSP.
