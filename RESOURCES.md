# Resources: NemoClaw and Enterprise Agent Architecture

## Primary Sources (Official Documentation)

### NVIDIA NemoClaw Documentation
- **URL**: https://docs.nvidia.com/nemoclaw/user-guide/openclaw/home
- **Trust Level**: HIGH (Official NVIDIA documentation)
- **Content**: Complete reference for NemoClaw, OpenShell, OpenClaw, Blueprints
- **Key Pages**:
  - `/about/ecosystem.md` - Defines OpenShell vs OpenClaw distinction
  - `/about/how-it-works.md` - Blueprint structure and verification
  - `/security/best-practices.md` - Five protection layers
  - `/inference/about-inference-routing.md` - Credential isolation
  - `/manage-sandboxes/configure-sandboxes/review-sandbox-hardening.md` - Landlock LSM

### LangChain DeepAgents Documentation
- **URL**: https://docs.langchain.com/oss/python/deepagents/code/overview
- **Trust Level**: HIGH (Official LangChain documentation)
- **Content**: dcode CLI, agent creation, sandbox providers, configuration
- **Key Pages**:
  - `/code/overview` - What is dcode
  - `/code/remote-sandboxes` - Sandbox-as-tool pattern
  - `/code/configuration` - Config resolution order
  - `/quickstart` - Agent loop (Inspect -> Edit -> Run -> Test -> Summarize)

## Blog Posts and Announcements

### NemoClaw Blueprint Launch
- **URL**: https://www.langchain.com/blog/langchain-and-nvidia-launch-the-nemoclaw-deep-agents-blueprint
- **Trust Level**: HIGH (Official LangChain blog)
- **Key Insights**:
  - Three-layer stack: dcode + Nemotron + OpenShell
  - "agent performance improves when model, harness, evals, and runtime are tuned together"
  - 10x cost efficiency benchmark ($4.48 vs $43.48)
  - Enterprise control requirements

### Harness Tuning Playbook
- **URL**: https://www.langchain.com/blog/tuning-the-harness-not-the-model-a-nemotron-3-ultra-playbook
- **Trust Level**: HIGH (Official LangChain blog)
- **Key Insights**:
  - Harness = system prompts + tool descriptions + middleware
  - Context engineering at point of need vs system prompt
  - Model-harness matching philosophy

## GitHub Repositories

### NVIDIA OpenShell
- **URL**: https://github.com/NVIDIA/OpenShell
- **Trust Level**: HIGH (Official NVIDIA repo)
- **Status**: Alpha (single-player mode)
- **Content**: Source code, issue tracker, roadmap

### LangChain DeepAgents
- **URL**: https://github.com/langchain-ai/deepagents
- **Trust Level**: HIGH (Official LangChain repo)
- **Content**: dcode source, examples, integration tests

## Communities for Wisdom

### LangChain Discord
- **URL**: https://discord.gg/langchain
- **Focus**: DeepAgents, LangGraph, agent development
- **Channels**: #deep-agents, #langgraph

### NVIDIA Developer Forums
- **URL**: https://forums.developer.nvidia.com/
- **Focus**: NemoClaw, OpenShell, enterprise deployment
- **Tags**: nemoclaw, openshell, ai-agents

### Reddit
- **r/LangChain**: General LangChain discussion
- **r/LocalLLaMA**: Self-hosted inference discussion (relevant for Ollama/vLLM)

## Related Reading

### Sandboxing and Security
- Landlock LSM Documentation: https://docs.kernel.org/userspace-api/landlock.html
- Container Security Best Practices: https://docs.docker.com/engine/security/

### Agent Architectures
- LangGraph Documentation: https://langchain-ai.github.io/langgraph/
- Claude Code Documentation: https://docs.anthropic.com/en/docs/claude-code
