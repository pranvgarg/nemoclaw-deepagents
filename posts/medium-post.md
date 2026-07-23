# I Spent a Day Understanding How NVIDIA Sandboxes AI Agents

Last week I kept seeing "NemoClaw" pop up. NVIDIA and LangChain announced something about governed agents and sandboxed execution. The diagrams looked impressive. I had no idea what any of it meant.

So I dug in.

## The Problem Nobody Wants to Talk About

AI coding agents are powerful. They're also dangerous in ways you don't notice until something breaks.

An agent with shell access can leak API keys in logs. It can hit endpoints you didn't authorize. It can read files it shouldn't. It can exfiltrate your codebase through a clever prompt injection you never saw coming.

Most "agent security" stops at confirmation prompts. That's not security. That's hoping the agent asks permission before doing something bad. Hope is not a strategy.

NVIDIA's answer is kernel-level sandboxing. Not application permissions. Not "please don't do bad things." Kernel enforcement that the agent cannot bypass because there's nothing to bypass from userspace. The restrictions are enforced by the Linux kernel itself.

## The Terminology That Confused Me

I spent an embarrassing amount of time confused about OpenShell vs OpenClaw. Let me save you the trouble:

- **OpenShell** = the sandbox (the box, the walls, the enforcement)
- **OpenClaw** = the agent (the thing inside the box)
- **NemoClaw** = the CLI that sets everything up
- **Blueprint** = a versioned YAML package with image, policy, and inference config

OpenShell is the container technology. OpenClaw is what runs inside. They're different layers of the stack. Once that clicked, the architecture made sense.

A Blueprint bundles everything needed to run a specific agent configuration: the container image definition, the security policy, the inference routing rules. Blueprints are SHA-256 verified and immutable once published. You can't tamper with them after the fact.

## Five Layers of "You Can't Do That"

NemoClaw doesn't have "a security layer." It has five, and they all use deny-by-default. Nothing is allowed unless explicitly permitted.

### 1. Network Layer

Every outbound connection goes through a CONNECT proxy. The proxy identifies which binary is making the request by reading `/proc/<pid>/exe` and computing its SHA-256 hash.

You can write a policy like "git can access github.com and nothing else can." Not just by process name — by the actual binary hash. A malicious script can't rename itself to "git" and bypass the policy. The proxy knows the difference.

The policy evaluation uses Open Policy Agent (OPA). Your rules are Rego policies that get evaluated in real time. Every connection is ALLOW, ROUTE (for inference), or DENY with full logging.

```
# Example: only git can reach github.com
allow_egress {
    input.binary_hash == "sha256:abc123..."
    input.destination == "github.com"
}
```

### 2. Filesystem Layer

Uses Landlock LSM, a Linux kernel feature available since kernel 5.13. The agent can write to `/sandbox` and `/tmp`. Everything else is read-only or invisible.

This isn't enforced by the application. It's enforced by the kernel. The agent can't bypass it because there's nothing to bypass from userspace. Even if the agent finds a zero-day in its runtime, Landlock still blocks filesystem access. The kernel doesn't care what the agent thinks it should be allowed to do.

The application order matters: Namespace first, then privilege drop, then Landlock, then seccomp. Each layer locks down before the next one applies.

### 3. Process Layer

Fifteen capabilities get dropped before the agent runs:

- `CAP_SYS_ADMIN` — basically root
- `CAP_SYS_PTRACE` — debug other processes
- `CAP_NET_RAW` — raw sockets for packet sniffing
- `CAP_SYS_MODULE` — load kernel modules
- `CAP_MKNOD` — create device files
- `CAP_SETUID` / `CAP_SETGID` — change user/group
- And eight more...

If a capability is dangerous, it's gone. The agent runs with minimal privileges. Seccomp-bpf filters block dangerous syscalls at the kernel level. The agent literally cannot call certain system functions.

### 4. Gateway Layer

Authentication for the control plane. Device authentication is enabled by default. The gateway binds to 127.0.0.1 (loopback only).

There are different JWT scopes. The admin scope never auto-approves — you have to manually confirm privileged operations. Read operations might auto-approve depending on your policy tier (Restricted, Balanced, or Open).

### 5. Inference Layer

This one's clever. The agent calls `inference.local` for LLM requests. That's a virtual endpoint.

OpenShell intercepts the request on the host, injects the actual API key from host environment variables, forwards to the real provider (OpenAI, Anthropic, NVIDIA NIM, whatever), and strips credentials from the response before returning it to the sandbox.

The agent never sees your API key. It can't leak what it doesn't have. The credentials exist only on the host side of the boundary, never inside the sandbox.

```
Agent (in sandbox)          Host (OpenShell)           Provider
      │                           │                        │
      ├──► inference.local ───────┤                        │
      │    (no credentials)       │                        │
      │                           ├──► api.openai.com ─────┤
      │                           │    (with OPENAI_API_KEY)│
      │                           │◄────── response ───────┤
      │◄─── response ─────────────┤                        │
      │    (credentials stripped) │                        │
```

## Where DeepAgents Fits

Here's where it gets interesting for LangChain users.

The agent layer is swappable. NemoClaw can run NVIDIA's bundled agent (OpenClaw) or LangChain's coding agent (DeepAgents/dcode). Same sandbox, different brain.

DeepAgents brings capabilities OpenClaw doesn't have:

**Any LLM support.** OpenClaw uses what's in the blueprint. DeepAgents works with any LLM via `provider:model` format — `openai:gpt-4o`, `anthropic:claude-sonnet-4-20250514`, `google:gemini-2.0-flash`, whatever.

**Persistent memory.** SQLite-backed memory that survives across sessions. Automatic compaction when context gets too long. The agent remembers what you worked on last week.

**Task decomposition.** The `write_todos` tool lets the agent break down complex tasks into steps, track progress, and maintain state across the work. It's planning, not just reacting.

**Subagent delegation.** DeepAgents can spawn child agents for parallel work. Research in one thread, implementation in another. Proper multi-agent orchestration.

**LangSmith tracing.** Full observability into what the agent is doing, token usage, latency, the whole picture. Debug production agent behavior.

**Human-in-the-loop.** Configurable approval for dangerous operations. You can set thresholds: auto-approve reads, require confirmation for writes, always block deletes.

For coding agents, DeepAgents plus NemoClaw's sandbox is probably the stack.

## The "Sandbox as Tool" Pattern

This architecture decision took me a minute to understand.

When you run dcode with OpenShell, the LLM loop runs on your local machine. The agent reasons locally — reading context, making decisions, planning next steps. But when the agent calls a tool like `read_file` or `execute`, those calls go to the remote sandbox.

Your machine does the thinking. The sandbox does the doing.

```
┌─────────────────────────────────────────────────────────┐
│                    Your Machine                          │
│  ┌─────────────────────────────────────────────────┐    │
│  │              DeepAgents / dcode                  │    │
│  │  • LLM inference calls                          │    │
│  │  • Memory management                            │    │
│  │  • Tool dispatch                                │    │
│  │  • Planning (write_todos)                       │    │
│  └─────────────────────────────────────────────────┘    │
│                         │                                │
│                         ▼                                │
│              Tool calls: read_file(),                    │
│              write_file(), execute()                     │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                 Remote Sandbox (OpenShell)               │
│  • Filesystem access (read/write /sandbox only)         │
│  • Command execution (capability-restricted)            │
│  • Network egress (proxy-filtered)                      │
└─────────────────────────────────────────────────────────┘
```

This means the sandbox can be locked down hard without limiting what the agent can reason about. The agent can think about anything. It just can't act outside its sandbox.

Credential isolation actually works in this model. The API key lives on your machine, injected at the last moment by OpenShell, never inside the sandbox. A compromised sandbox can't exfiltrate your credentials because they were never there.

## How It Actually Works: Request Flow

Let me walk through what happens when you run a NemoClaw agent:

1. **Blueprint resolution.** NemoClaw fetches the blueprint YAML, verifies its SHA-256 digest, pulls the container image.

2. **Sandbox creation.** OpenShell spins up an isolated environment — namespaces (PID, network, mount, user), cgroups for resource limits, the whole container stack.

3. **Security hardening.** Capabilities dropped, Landlock rules applied, seccomp filters installed. This happens in order: namespace → privilege drop → Landlock → seccomp.

4. **Agent startup.** The agent (OpenClaw or DeepAgents) starts inside the sandbox. It can only see `/sandbox` and `/tmp` as writable.

5. **Tool execution.** When the agent calls a tool, the request goes through policy evaluation. Network calls hit the proxy, filesystem calls hit Landlock, everything is logged.

6. **Inference routing.** LLM calls go to `inference.local`, get intercepted, credentials injected, forwarded to the real provider, response sanitized and returned.

Every step has logging. You can audit exactly what the agent did, what it tried to do, and what got blocked.

## What I'm Still Figuring Out

A few things I don't have clean answers to yet:

**Performance overhead.** Every file read is now a network call when using remote sandbox mode. How bad is the latency? For small codebases, probably fine. For monorepos with thousands of files? I haven't tested.

**Multi-tenant deployment.** OpenShell is still "single-player mode" as far as I can tell. Enterprise with 50 developers sharing sandboxes? That story isn't fully told yet.

**Custom policies.** There are three presets (Restricted, Balanced, Open). But what if I need something specific — allow PyPI but block npm, allow one internal registry? The docs hint at custom OPA policies but the examples are sparse.

**Debugging sandboxed agents.** When something goes wrong inside the sandbox, how do you debug it? Standard tools might not be available. Logging exists, but interactive debugging?

**Windows and macOS.** Landlock is Linux-only. OpenShell uses containers which are Linux-native. What's the story for developers on other platforms? Presumably Docker or a remote Linux sandbox, but the documentation doesn't cover this well.

## Why This Matters

AI agents are getting more capable. That's the whole point. But capability without containment is a disaster waiting to happen.

Most agent security today is theater. Confirmation dialogs, permission prompts, "are you sure?" buttons. These assume the agent is cooperating. They assume the agent will ask before doing something dangerous.

That assumption breaks when:
- The agent is confused or hallucinating
- The agent is compromised via prompt injection
- The agent has an emergent goal misalignment
- The user just clicks "yes" without reading

Kernel-level sandboxing doesn't care about any of that. The agent can want to read `/etc/passwd` all it wants. Landlock says no. The agent can try to exfiltrate data to a random IP. The proxy says no. The agent can attempt to escalate privileges. The dropped capabilities say no.

The restrictions don't depend on the agent's cooperation. That's the whole point.

## The Teaching Materials

I built a set of interactive lessons while learning this. Ten HTML files with Mermaid diagrams, code examples, and interactive quizzes. Covers everything from "what is OpenShell" to kernel-level implementation details of Landlock and seccomp.

The lessons include:
- Fundamentals — what each component is and isn't
- Architecture deep dive — how the five layers connect
- dcode vs Claude Code comparison
- DeepAgents technical internals — planning, memory, subagents
- Sandbox implementation — kernel features, syscall filtering
- Blueprint to agent flow — the full onboarding sequence
- Human-in-the-loop patterns
- Multi-agent orchestration
- Five protection layers — the technical deep dive

**GitHub**: https://github.com/[YOUR-USERNAME]/harness

If you're trying to understand NemoClaw, it might save you some time.

## Further Reading

- [NVIDIA NemoClaw Documentation](https://docs.nvidia.com/nemoclaw/user-guide/openclaw/home)
- [LangChain DeepAgents Documentation](https://docs.langchain.com/oss/python/deepagents/code/overview)
- [NemoClaw Blueprint Announcement](https://www.langchain.com/blog/langchain-and-nvidia-launch-the-nemoclaw-deep-agents-blueprint)
- [Harness Tuning Playbook](https://www.langchain.com/blog/tuning-the-harness-not-the-model-a-nemotron-3-ultra-playbook)
- [Landlock LSM Documentation](https://docs.kernel.org/userspace-api/landlock.html)
- [Seccomp BPF](https://www.kernel.org/doc/html/latest/userspace-api/seccomp_filter.html)

---

*I'm an AI engineer working on agent systems. If you found this useful, I write about practical AI engineering problems — the stuff that matters when you're actually building, not just reading about it.*
