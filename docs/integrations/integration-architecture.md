# Integration Architecture (P4–P5 Design)

**Version:** 0.1.0 (Foundation)  
**Boundary:** No external integrations or credentials are created during Prompt 01 or P0.

---

## 1. Integration Registry & Adapter Pattern

All external integrations sit behind narrow TypeScript interfaces inside `src/integrations/`:

```text
src/integrations/
├── registry.ts              # Feature-flagged adapter lookup (env-driven)
├── ai/
│   ├── ai-provider.ts       # AiAssistProvider interface + consent/redaction guard
│   └── adapters/            # Future OpenAI / Gemini / Anthropic / Ollama adapters
├── webhooks/
│   ├── dispatcher.ts        # Outbound event payload builder + HMAC-SHA256 signer
│   └── retry-policy.ts      # Bounded exponential backoff + SSRF URL validator
└── connectors/              # Future GitHub Gist sync, Slack/Discord unfurler, MCP bridge
```

## 2. Outbound Webhook Lifecycle (P4)
- **Supported Events:** `paste.created`, `paste.viewed_exhausted`, `paste.expired`, `paste.deleted`, `workspace.member_added`.
- **Security:**
  - Strict SSRF prevention: reject private/loopback/link-local IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`) and require HTTPS in production.
  - Payload signed with `X-PasteBeacon-Signature: t=<ts>,v1=<hmac_sha256>` so receivers verify authenticity and replay window.
  - Never include plaintext of password-locked or E2EE pastes in webhook payloads—emit metadata IDs/events only.

## 3. MCP Integration Design (P4)
- Expose a thin Model Context Protocol (MCP) server (local stdio or authenticated HTTP) calling PasteBeacon's `/api/v1/*` endpoints using a user's scoped PAT (`pastes:read`, `pastes:write`), enabling AI coding assistants (Antigravity, VS Code, Claude/Gemini agents) to save or fetch snippets cleanly with explicit TTLs.
