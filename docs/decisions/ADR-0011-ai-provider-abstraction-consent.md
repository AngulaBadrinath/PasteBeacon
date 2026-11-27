# ADR-0011: AI Provider Abstraction and User Consent

**Status:** Proposed (Active for P0 Foundation)  
**Date:** 2026-11-27  
**Owner:** Principal Product & Architecture Agent / Security Engineer

## Context
P5 plans optional developer AI tools (explain code, summarize, secret scan, format). Sending user snippets to external LLMs automatically or requiring an AI key to run PasteBeacon would violate privacy and operational economy.

## Decision
1. **Strictly Optional & Disabled by Default:** `AI_ENABLED` defaults to `false`; zero AI SDKs installed before P5; P0–P4 run 100% without AI keys.
2. **Provider-Independent Interface:** Define `AiAssistProvider` in `src/integrations/ai/` so Gemini, OpenAI, Anthropic, or local Ollama can plug in interchangeably.
3. **Mandatory Consent & Secret Pre-Scan:** Never transmit paste content automatically. Every AI action requires explicit user trigger + confirmation modal displaying what content leaves the server and warning if regex detects credentials.

## Alternatives Considered
- **Auto-summarizing or auto-tagging every paste on creation:** Unacceptable privacy risk and unnecessary token cost.

## Consequences & Trade-Offs
- **Positive:** Zero leakage surprise, zero baseline cost, full compliance with privacy-by-design.
- **Trade-Off:** One extra confirmation click on AI features (can offer session-level opt-in preference with clear indicator in P5).
