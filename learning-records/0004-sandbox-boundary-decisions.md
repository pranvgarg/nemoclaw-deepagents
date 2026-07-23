# Learning Record 0004: Sandbox Boundary Decisions for Multi-Agent Systems

**Date:** 2026-07-22  
**Topic:** When to use shared vs separate sandboxes in multi-agent architectures

## Key Insight

The decision to share or separate sandboxes depends on five factors:

| Factor | Shared OK | Separate Needed |
|--------|-----------|-----------------|
| Credential scope | Same credentials | Different credentials |
| Blast radius | Acceptable to share | Must contain independently |
| Trust level | Same trust boundary | Different trust levels |
| Resource needs | Similar | GPU vs minimal |
| Network access | Same egress rules | Different allowed hosts |

## Case Study: Identity Resolution

**Shared sandbox (all LLM agents):**
- Fields Discovery, Similarity Match, Approximate Identity
- Why: Same document, same DB credentials, same output format

**Outside sandbox (deterministic):**
- Policy Gateway
- Why: Different trust level — if LLM is compromised via prompt injection, it cannot influence final accept/reject

## Nested Agent Policy Inheritance

**Critical rule:** Child can never have MORE permissions than parent. Policies only narrow, never widen.

```
Level 0 (Orchestrator): network=[*.internal.com]
Level 1 (Field Discovery): network=[db.internal.com]  // narrower
Level 2 (Name Extractor): network=[]  // even narrower
```

This prevents privilege escalation through subagent spawning.

## Practical Application

For financial systems:
1. Group agents by credential scope
2. Put deterministic gates outside LLM sandbox
3. Use policy inheritance for nested agents
4. Never let child exceed parent permissions

## Questions to Revisit

- How does OpenShell currently handle nested sandbox creation?
- Is there a performance cost to separate sandboxes vs shared?
- How to audit which sandbox boundary a decision came from?
