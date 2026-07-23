# NemoClaw & DeepAgents Learning Materials

Interactive lessons for understanding NVIDIA's NemoClaw, OpenShell sandboxing, and LangChain's DeepAgents architecture.

## What's Inside

12 comprehensive HTML lessons with Mermaid diagrams, code examples, and interactive quizzes:

| Lesson | Topic |
|--------|-------|
| 01 | Fundamentals - What Is What |
| 02 | Architecture Deep Dive |
| 03 | dcode vs Claude Code |
| 04 | Additional Questions |
| 05 | DeepAgents Technical Deep Dive |
| 06 | Sandbox Technical Implementation |
| 07 | Blueprint to Agent Flow |
| 08 | Human-in-the-Loop Deep Dive |
| 09 | Multi-Agent Systems |
| 10 | Five Protection Layers Deep Dive |
| 11 | Harness Tuning & Policy Gateways |
| 12 | Sandbox Deployment Options & Kubernetes |

## Quick Start

Open any lesson in your browser:

```bash
# Clone the repo
git clone https://github.com/[YOUR-USERNAME]/harness.git

# Open a lesson
open lessons/0001-fundamentals.html
```

## Key Concepts Covered

### NemoClaw Stack
- **NemoClaw** - Orchestration layer, CLI tooling
- **OpenShell** - Sandbox runtime (the box)
- **OpenClaw** - Default agent (what's in the box)
- **Blueprint** - Versioned config packages

### Five Security Layers
1. **Network** - Binary-scoped egress via CONNECT proxy
2. **Filesystem** - Landlock LSM kernel enforcement
3. **Process** - Capability drops, seccomp filters
4. **Gateway** - Device authentication, JWT scopes
5. **Inference** - Credential isolation via inference.local

### DeepAgents Features
- Any LLM via `provider:model` format
- Persistent memory with SQLite
- Task planning via `write_todos`
- Subagent delegation
- LangSmith tracing
- Human-in-the-loop approval

## Reference Documents

- `reference/0001-glossary.html` - 25+ terms defined
- `reference/0002-architecture-diagrams.html` - Visual reference
- `reference/0003-deepagents-code-reference.html` - Code snippets
- `reference/0004-openshell-technical-internals.html` - Kernel details

## Sources

All content based on official documentation:
- [NVIDIA NemoClaw Docs](https://docs.nvidia.com/nemoclaw/user-guide/openclaw/home)
- [LangChain DeepAgents](https://docs.langchain.com/oss/python/deepagents/code/overview)
- [NemoClaw Blueprint Announcement](https://www.langchain.com/blog/langchain-and-nvidia-launch-the-nemoclaw-deep-agents-blueprint)
- [Harness Tuning Playbook](https://www.langchain.com/blog/tuning-the-harness-not-the-model-a-nemotron-3-ultra-playbook)

## License

MIT
