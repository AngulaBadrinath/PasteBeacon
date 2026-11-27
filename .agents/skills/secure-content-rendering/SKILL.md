---
name: secure-content-rendering
description: Enforces XSS-safe rendering of user paste text, Markdown sanitization, raw endpoint headers, and Content-Security-Policy configuration. Use when implementing or reviewing paste viewing UIs.
---

# Secure Content Rendering

## Purpose
Guarantee zero script execution (`REQ-SEC-001`) when rendering untrusted user-supplied text, code, or Markdown in `/p/:id` and future `/raw` views.

## When to Invoke
- Building or editing `src/app/p/[id]/page.tsx`, paste viewer components, syntax highlighters, or Markdown renderers.
- Configuring `next.config.*` security headers.

## Inputs Required
- Viewer component code, header middleware/config, and [ADR-0007](../../../docs/decisions/ADR-0007-content-rendering-xss.md).

## Step-by-Step Workflow
1. In P0, render `paste.content` strictly as a React escaped text child inside `<pre><code>{content}</code></pre>`.
2. Ban `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, and unescaped template string HTML across paste views.
3. For P1 Markdown, parse via AST and sanitize with `rehype-sanitize` strict allowlist (disallowing `<script>`, event handlers, and `javascript:`/`data:` URLs).
4. Set `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `X-Robots-Tag: noindex, nofollow`, and strict CSP headers.
5. Verify in Playwright with active XSS probes (`<script>`, `onerror`, `svg onload`, `javascript:` links).

## Verification Checklist
- [ ] Zero `dangerouslySetInnerHTML` on untrusted paste content.
- [ ] Playwright XSS execution suite passes (`window.__xss === undefined`).
- [ ] Security headers verified on live HTTP response.

## Failure Conditions
- Any script execution, alert dialog, or unsafe DOM injection triggered by paste content.

## Expected Output
Verified XSS-safe viewer components and passing `tests/security/` XSS tests.
