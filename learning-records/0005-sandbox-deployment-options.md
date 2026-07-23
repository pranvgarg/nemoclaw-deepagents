# Learning Record 0005: Sandbox Deployment Options for Kubernetes

**Date:** 2026-07-22  
**Topic:** Comparing sandbox deployment approaches for agentic systems on Kubernetes

## Key Insight

There are four distinct deployment options, each with different security/complexity trade-offs:

| Option | Infrastructure | Security Level | Complexity |
|--------|---------------|----------------|------------|
| A: Cloud Providers | External (E2B, Modal) | Container-level | Low |
| B: Custom K8s Backend | Your K8s | Container + seccomp | Medium |
| C: Self-Hosted OpenShell | Your K8s | Kernel-level (Landlock) | High |
| D: Hybrid (DeepAgents + OpenShell) | Your K8s | Kernel-level + orchestration | High |

## Critical Difference: LangChain vs OpenShell Sandboxes

**LangChain sandbox providers (E2B, Modal, etc.):**
- Container-level isolation only
- No binary-scoped network policies
- Must inject credentials INTO sandbox (security risk)
- Provider-managed security

**OpenShell sandbox:**
- Kernel-level isolation via Landlock LSM
- Binary-scoped network via CONNECT proxy + OPA
- Credential injection OUTSIDE sandbox via `inference.local`
- Full control over policy via Rego

## OpenShell on Kubernetes: Key Discoveries

1. **Official Helm chart exists:** `oci://ghcr.io/nvidia/openshell/helm-chart`
2. **Prerequisite:** Agent Sandbox CRDs from Kubernetes SIG
3. **Requires Linux kernel 5.13+** for Landlock support
4. **Compute drivers:** Docker, Podman, MicroVM, Kubernetes
5. **Supervisor topologies:** Combined (agent has capabilities) vs Sidecar (agent unprivileged)

## Hybrid Approach (Option D)

The official integration path: `langchain-ai/openshell-deepagent`

- DeepAgents provides: orchestration, AGENTS.md, Skills, HITL, LangSmith tracing
- OpenShell provides: Landlock, binary-scoped network, credential isolation, OPA policies

This combines harness tuning (Lesson 11) with kernel-level security.

## Practical Application

For financial/compliance workloads:
1. Choose Option C or D (kernel-level enforcement)
2. Deploy OpenShell via Helm on K8s nodes with kernel 5.13+
3. Use external PostgreSQL for HA (not SQLite)
4. Configure OIDC for authentication
5. Define OPA policies for network/filesystem rules

## Questions to Revisit

- How does multi-tenancy work when multiple sandboxes share a node?
- Performance overhead of CONNECT proxy for every network call?
- How to handle sandbox state persistence across restarts?

## Sources

- https://docs.nvidia.com/openshell/kubernetes/setup
- https://github.com/NVIDIA/OpenShell/blob/main/deploy/helm/openshell/README.md
- https://docs.langchain.com/oss/python/deepagents/sandboxes
- https://github.com/langchain-ai/openshell-deepagent
