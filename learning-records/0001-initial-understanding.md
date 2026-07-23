# Learning Record: Initial NemoClaw Understanding

**Date:** 2026-07-22
**Session:** 1

## Context
The learner came with knowledge of DeepAgents but needed clarity on the broader NemoClaw ecosystem, particularly:
- OpenShell vs OpenClaw distinction
- What a "Blueprint" is
- How the security model works
- Comparison with Claude Code

## Key Insights Gained

### 1. OpenShell vs OpenClaw Distinction
The critical insight that resolves the most common confusion:
- **OpenShell** = The sandbox (the box, the container, the environment)
- **OpenClaw** = The agent (what runs inside the box)

This is analogous to:
- OpenShell = The apartment (walls, locks, security)
- OpenClaw = The tenant (lives inside)

### 2. Blueprint as Configuration Package
A Blueprint is NOT just a config file - it's a versioned, immutable, digest-verified package containing:
1. Sandbox image (Dockerfile)
2. Policy configuration
3. Inference profile
4. Supporting assets

Key property: SHA-256 verification means reproducibility.

### 3. Five-Layer Security Model
NemoClaw uses deny-by-default across:
1. Network (binary-scoped egress rules)
2. Filesystem (Landlock LSM enforcement)
3. Process (capability drops, no-new-privileges)
4. Gateway (device auth, loopback binding)
5. Inference (credentials never enter sandbox)

Mnemonic: "No Funny Paths Get In" (Network, Filesystem, Process, Gateway, Inference)

### 4. Credential Isolation Pattern
The agent calls `inference.local` → OpenShell intercepts on host → credentials injected → forwarded to provider → response returned with credentials stripped.

This means: **Agent never sees raw API keys.**

### 5. dcode vs Claude Code Trade-offs
- **dcode**: Model-agnostic, remote sandbox, LangSmith tracing, programmatic API
- **Claude Code**: Claude-locked, local execution, simpler setup, optimized for Claude

Choose dcode/NemoClaw when: enterprise governance, model flexibility, cost optimization
Choose Claude Code when: best Claude experience, rapid local development

## Challenges Encountered
- Initial confusion between OpenShell and OpenClaw (resolved)
- Understanding where dcode fits in the NemoClaw stack (clarified: it's the agent harness)
- Understanding the "sandbox as tool" pattern (needs more hands-on experience)

## What To Explore Next
1. Hands-on: Install and run NemoClaw locally
2. Create a custom Blueprint for a specific domain
3. Write custom policy rules beyond the three preset tiers
4. Benchmark dcode vs Claude Code on real tasks

## Resources That Helped
- NVIDIA NemoClaw Ecosystem Docs: Critical for OpenShell/OpenClaw distinction
- LangChain Remote Sandboxes: Explained sandbox-as-tool pattern
- Harness Tuning Playbook: Context engineering insights

## Questions Still Open
1. Performance overhead of sandbox-as-tool pattern?
2. How will multi-tenant deployment work?
3. How to write custom policy rules?
4. GPU passthrough security implications?
