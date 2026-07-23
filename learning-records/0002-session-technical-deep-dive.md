# Learning Record: NemoClaw Technical Deep Dive Session

**Date:** 2026-07-22
**Session:** 2 (continuation)

## Session Summary

Deep technical exploration of NemoClaw, OpenShell, DeepAgents architecture. Used ultracode workflows to research and create comprehensive lessons.

## Key Technical Discoveries

### OpenShell Technical Implementation

**Built with:**
- **Rust** (90.7% of codebase) - CLI, drivers, gateway
- **Open Policy Agent (OPA)** - Policy evaluation engine
- **gRPC** - Gateway ↔ Driver communication via compute_driver.proto

**Container backends supported:**
- Docker (primary for local dev, uses host networking)
- Podman (rootless alternative)
- MicroVM/libkrun (VM-level isolation)
- Kubernetes (production, sidecar topology with init container)

**Linux kernel features used:**
1. **Landlock LSM** (kernel 5.13+) - Filesystem isolation at kernel level
2. **Namespaces** - Network, mount isolation; forces egress through CONNECT proxy
3. **Cgroups** - Resource limits (512 processes, 65536 file descriptors)
4. **Seccomp-bpf** - Syscall filtering, blocks raw socket paths

**Application order (critical):**
1. Namespace entry
2. Privilege drop
3. Landlock
4. Seccomp

**15 capabilities dropped:**
- Initial: cap_sys_admin, cap_sys_ptrace, cap_net_raw, cap_dac_override, cap_sys_chroot, cap_fsetid, cap_setfcap, cap_mknod, cap_audit_write, cap_net_bind_service
- During step-down: cap_setuid, cap_setgid, cap_fowner, cap_chown, cap_kill

**Fail-closed behavior:** Spawn aborts unless bounding set ends up empty.

### Policy Engine

- Uses OPA for evaluation
- Binary identification via `/proc/<pid>/exe` + SHA256 hash
- Network policy is hot-reloadable; filesystem/process policies locked at creation
- Two modes: L4-only (host, port, binary) and L7 inspection (TLS termination, HTTP method/path)

### NemoClaw Configuration Difference

**NemoClaw + OpenClaw:**
- NVIDIA's bundled general-purpose agent
- Fixed harness, basic memory, CLI only

**NemoClaw + DeepAgents (dcode):**
- LangChain's coding agent
- Tunable harness, persistent memory with SQLite + compaction
- AGENTS.md skills, subagent delegation
- Python SDK (`create_deep_agent()`), LangSmith tracing
- Works with ANY LLM via `provider:model` format

### DeepAgents Features

1. **Planning:** `write_todos` for task decomposition
2. **Memory:** SQLite + compaction + semantic retrieval
3. **Skills:** AGENTS.md (user + project level)
4. **Subagents:** Configurable delegation with isolated tools
5. **HITL:** HumanApprovalMiddleware with patterns
6. **Sandbox-as-tool:** LLM loop local, tool calls to remote sandbox

## Code Snippets Saved

```python
# Create DeepAgent with OpenShell
from deepagents import create_deep_agent
from deepagents.sandboxes import OpenShellSandbox

sandbox = OpenShellSandbox(
    blueprint="nemoclaw/deep-agents-code:latest",
    policy_tier="balanced"
)

agent = create_deep_agent(
    model="nvidia:nemotron-3-ultra",
    sandbox=sandbox
)
```

```yaml
# Landlock filesystem policy
filesystem_policy:
  read_only: [/usr, /lib, /proc, /etc]
  read_write: [/sandbox, /tmp]
```

```bash
# OpenShell CLI
openshell sandbox create -- <agent>
openshell policy set <name> --policy file.yaml
openshell inference set --provider nvidia --model nemotron
```

## Files Created This Session

### Lessons
- `0005-deepagents-technical-deep-dive.html` - DeepAgents architecture, code examples
- `0006-0009` - In progress via workflow (sandbox tech, blueprint flow, HITL, multi-agent)

### References
- `0003-deepagents-code-reference.html` - Quick code reference
- `0004-openshell-technical-internals.html` - Kernel features, capabilities, CLI

## Open Questions for Future Sessions

1. How to create custom Blueprints for specific domains?
2. Hands-on: Install and run NemoClaw locally
3. Write custom policy rules beyond preset tiers
4. Build multi-agent system with isolated sandboxes
5. Benchmark dcode vs Claude Code on real tasks

## Resources Used

- https://docs.nvidia.com/nemoclaw/user-guide/openclaw/
- https://docs.langchain.com/oss/python/deepagents/code/
- https://github.com/NVIDIA/OpenShell
- https://www.langchain.com/blog/langchain-and-nvidia-launch-the-nemoclaw-deep-agents-blueprint
