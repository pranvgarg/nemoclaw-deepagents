# Learning Record 0003: Harness Tuning vs Policy Gateway

**Date:** 2026-07-22  
**Topic:** Understanding the difference between prompt-level rules and enforcement-level rules

## Key Insight

There are two fundamentally different types of rules in an agentic system:

1. **Prompt-level rules (AGENTS.md)** — The LLM reads them and is ASKED to follow them. Advisory.
2. **Enforcement-level rules (Policy Gateway)** — Evaluated AFTER the LLM outputs, deterministically. Mandatory.

## Why This Matters

In financial systems (like identity resolution for Cash App), you cannot rely solely on the LLM following instructions. The LLM might:
- Hallucinate confidence scores
- Ignore thresholds under prompt injection
- Make mistakes due to confusion

The Policy Gateway catches these because it's deterministic code, not LLM-based.

## The Pattern

```
AGENTS.md says: "If confidence < 0.7, flag for review"
LLM outputs: {confidence: 0.95}  // might be hallucinated

Policy Gateway independently evaluates evidence → actual confidence = 0.65
Policy Gateway decision: HUMAN_REVIEW (overrides LLM's claim)
```

## Practical Application

- Use AGENTS.md for **domain knowledge** (how to interpret this client's data)
- Use Policy Gateway for **compliance requirements** (what must happen)
- The harness improves quality; the gateway prevents harm

## Related Concepts

- Defense in depth
- Trust boundaries
- Structured output enforcement

## Questions to Revisit

- How to compute confidence deterministically (not trusting LLM's self-assessment)?
- What evidence fields should the Policy Gateway re-evaluate?
- How granular should client-specific rules be?
