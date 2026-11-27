# ADR-0007: Content Rendering and XSS Protection

**Status:** Proposed (Active for P0 Foundation)  
**Date:** 2026-11-27  
**Owner:** Security & Privacy Engineer / Frontend Engineer

## Context
`REQ-SEC-001` requires `GET /p/:id` to render arbitrary untrusted user paste text safely in HTML with zero script execution (`<script>`, `onerror`, `javascript:` URIs, SVG payloads).

## Decision
1. In **P0**, render paste `content` strictly as a React escaped text child inside `<pre><code>{paste.content}</code></pre>`. Never use `dangerouslySetInnerHTML`, `innerHTML`, or unescaped template interpolation.
2. Enforce strict security headers (`Content-Security-Policy` with `script-src 'self'` / `object-src 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`).
3. In **P1**, render syntax-highlighted code using safe token spans or CodeMirror 6 read-only mode, and render Markdown strictly through an explicit allowlist sanitizer (`rehype-sanitize`) blocking raw HTML and unsafe URL protocols (`javascript:`, `data:`).

## Alternatives Considered
- **Server-side raw HTML injection + regex stripping:** Regex HTML sanitization is famously bypassable; React auto-escaping + AST-based `rehype-sanitize` eliminates that entire bug class.

## Consequences & Trade-Offs
- **Positive:** Immune to stored/reflected XSS across arbitrary script payloads in P0 and structured Markdown in P1.
- **Trade-Off:** Inline HTML embedded inside P1 Markdown pastes is stripped rather than executed (intended security behavior).

## Security & Operational Implications
- Verified in CI by Playwright XSS execution tests (`tests/security/`).
