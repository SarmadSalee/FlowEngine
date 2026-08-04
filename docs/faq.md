# FAQ

## General

**Is FlowEngine AI really free?**
Yes. MIT-licensed and self-hostable. Revenue comes from optional services:
managed hosting, consulting, custom automation, enterprise support, training.

**Can I use it in production?**
Yes — it ships with retries, rate limiting, logging, monitoring, and a validated
workflow engine. Self-host or use managed hosting.

**Which AI providers work?**
OpenAI, Anthropic Claude, Google Gemini, DeepSeek, OpenRouter. Bring your own keys.

## Technical

**Do I need to write code?**
No. The visual builder is drag-and-drop and the AI assistant generates workflows
from natural language. Developers can still use the SDK, REST API, plugins.

**Where does my data go?**
Self-hosted → stays on your infrastructure. Managed hosting → your isolated
Supabase project. We never train models on your data.

**Can I add my own nodes?**
Yes. See [nodes.md](nodes.md) and [plugins.md](plugins.md).

**How do templates handle failures?**
Each template declares a retry strategy (exponential backoff), rate limiting, a
fallback, and monitoring alerts. Failures produce structured logs.

## Community

**How do I contribute a template?**
Add it to `packages/core/src/templates/catalog.ts` or as JSON in `templates/`.
Follow [templates.md](templates.md) and [contributing.md](contributing.md).

**How do I become a verified creator?**
Get 3+ accepted contributions and request verification.

**Where can I ask questions?**
GitHub Discussions, Discord, or issues.
