---
name: ai-integration-privacy
description: Enforces opt-in consent, secret pre-scanning, kill-switch isolation, and provider abstraction for P5 AI features. Use when designing or implementing AI-assisted developer tools.
---

# AI Integration Privacy

## Purpose
Guarantee PasteBeacon's optional P5 AI tools never transmit user code silently, never block core functionality, and warn users about potential secrets (`ADR-0011`).

## When to Invoke
- Designing or implementing P5 AI features (`explain`, `summarize`, `format`, `secret-scan`).

## Inputs Required
- [ADR-0011](../../../docs/decisions/ADR-0011-ai-provider-abstraction-consent.md) and [provider-matrix.md](../../../docs/integrations/provider-matrix.md).

## Step-by-Step Workflow
1. Verify `AI_ENABLED=false` (default) cleanly disables AI UI/endpoints while all paste features work 100% normally without an AI API key.
2. Require explicit `user_consented: true` triggered by a direct user button click—never fire LLM requests on page load or paste save.
3. Run local regex/entropy secret detection *before* showing the consent modal so users see warnings if API keys/tokens are present.
4. Disclose exact payload scope and provider data-retention policy in the confirmation UI; exclude E2EE pastes (`is_e2ee = true`) from server-side AI calls.
5. Route calls through `AiAssistProvider` interface so providers (or local Ollama) remain swappable.

## Verification Checklist
- [ ] App boots and passes P0–P4 tests with zero AI keys set.
- [ ] E2E test verifies zero outbound AI network requests before explicit consent click.

## Failure Conditions
- Background auto-scanning/uploading user pastes to external LLM APIs or claiming AI security checks are infallible.

## Expected Output
Privacy-verified AI adapter and consent UI compliant with `ADR-0011`.
