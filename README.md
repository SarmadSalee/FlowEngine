<div align="center">

# ⚡ FlowEngine AI

### The largest open-source collection of **AI Automation Templates** for businesses

**50+ production-ready automations · Visual workflow builder · Any AI provider · 100% MIT open source**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](docs/contributing.md)
[![CI](https://github.com/flowengine-ai/flowengine/actions/workflows/ci.yml/badge.svg)](https://github.com/flowengine-ai/flowengine/actions/workflows/ci.yml)
[![GitHub Stars](https://img.shields.io/github/stars/flowengine-ai/flowengine?style=social)](https://github.com/flowengine-ai/flowengine)

</div>

---

## What is FlowEngine AI?

FlowEngine AI helps developers, agencies, and companies automate repetitive work with AI. It is a
monorepo containing a **typed automation engine**, a **community marketplace of 50+ AI automation
templates**, a **visual workflow builder**, and a **production-ready REST API + web app**.

Every template ships with the full production contract: **workflow diagram, configuration, inputs,
outputs, example prompt, JSON config, API endpoints, webhook support, logs, error handling, rate
limiting, retry strategy, and monitoring.**

```
Webhook → AI Compose → Condition → Email → CRM Sync
```

Describe what you want to automate and the **AI assistant generates the workflow, nodes, prompts,
and API calls** for you. Or pick from the catalog and install a template in one click.

---

## 📸 Screenshots

<img src="apps/web/public/Screenshot%202026-08-04%20150432.png" alt="FlowEngine AI screenshot 1" width="600">

<img src="apps/web/public/Screenshot%202026-08-04%20150511.png" alt="FlowEngine AI screenshot 2" width="600">

<img src="apps/web/public/Screenshot%202026-08-04%20150723.png" alt="FlowEngine AI screenshot 3" width="600">

---

## ✨ Features

| Area | What you get |
| --- | --- |
| 📦 **Template Catalog** | 50+ templates across Sales, Marketing, Support, HR, Finance, Legal, Dev, Ops, E-commerce, Healthcare, Education |
| 🧩 **Automation Engine** | Typed graph execution with retries, rate limiting, backoff, and structured logs |
| 🎨 **Visual Builder** | Drag-and-drop nodes: AI, Webhook, API, Database, Email, WhatsApp, Delay, Condition, Loop, Transform, Function, Variables, Scheduler |
| 🤖 **AI Generation** | Turn natural language into a full workflow (nodes + prompts + API calls) |
| 🏪 **Marketplace** | Community uploads, ratings, downloads, stars, verified creators, trending, newest |
| 🔌 **Plugins** | Custom node types and executors via the plugin system |
| 🔑 **Multi-Provider AI** | OpenAI, Anthropic Claude, Google Gemini, DeepSeek, OpenRouter — swap with one config |
| 📊 **Monitoring** | Per-workflow logs, metrics, alerts, execution history, usage analytics |
| 🚀 **Deployable** | Docker, Docker Compose, GitHub Actions, Vercel, Railway, Supabase storage |

## 🧭 Repository structure

```
flowengine/
├── apps/
│   ├── web/                # React 19 + Vite + Tailwind + shadcn-style UI
│   └── api/                # Express + Prisma + Better Auth REST API
├── packages/
│   └── core/               # Types, template catalog, automation engine, AI adapters
├── sdk/                    # TypeScript SDK (@flowengine/sdk)
├── templates/              # JSON template definitions (community)
├── docs/                   # Full documentation
├── examples/               # Runnable examples
├── community/              # Community extensions & integrations
├── .github/                # CI/CD, issue & PR templates
└── docker-compose.yml      # One-command local stack
```

## 🚀 Quick start

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL 16 (or use Docker below)

### Install & run

```bash
# 1. Clone
git clone https://github.com/flowengine-ai/flowengine.git
cd flowengine

# 2. Install dependencies
pnpm install

# 3. Configure environment
cp .env.example .env
#  → set DATABASE_URL and your AI provider keys (OPENAI_API_KEY, etc.)

# 4. Prepare the database
pnpm db:migrate
pnpm db:seed

# 5. Start the dev stack (web :5173, API :4000)
pnpm dev
```

- Web app → http://localhost:5173
- API → http://localhost:4000
- Health → http://localhost:4000/healthz
- API meta → http://localhost:4000/api/v1/meta

### Docker (recommended for local demo)

```bash
docker compose up -d
```

### Production

```bash
cp .env.example .env        # set strong secrets & keys
docker compose -f docker-compose.prod.yml up -d --build
```

---

## 📚 Documentation

| Doc | Description |
| --- | --- |
| [Installation](docs/installation.md) | Manual, Docker, and production setup |
| [Quick Start](docs/quickstart.md) | Build and run your first automation |
| [Architecture](docs/architecture.md) | System design & diagrams |
| [API Reference](docs/api.md) | Full REST API reference |
| [Automation Engine](docs/engine.md) | Node types, execution, retries, rate limiting |
| [Plugin Development](docs/plugins.md) | Custom nodes & executors |
| [Custom Node Guide](docs/nodes.md) | Building new node types |
| [Templates](docs/templates.md) | Template format & how to contribute |
| [Marketplace](docs/marketplace.md) | Publish, rate, star, download |
| [Contributing](docs/contributing.md) | How to contribute |
| [Roadmap](docs/roadmap.md) | Public roadmap |
| [FAQ](docs/faq.md) | Frequently asked questions |

## 📦 SDK & CLI

```bash
pnpm add @flowengine/sdk
```

```ts
import { FlowEngine } from '@flowengine/sdk';

const ff = new FlowEngine({ apiUrl: 'http://localhost:4000', apiKey: process.env.FLOWENGINE_API_KEY });

// List templates
const templates = await ff.listTemplates({ category: 'Sales' });

// Run a template
const result = await ff.runWorkflow({ templateSlug: 'lead-follow-up', payload: { lead_name: 'Ada' } });

// Generate a workflow from natural language
const generated = await ff.generateWorkflow('Automatically reply to customer emails and save leads into HubSpot');
```

## 🧑‍💻 Contributing

We'd love your help. Every template, node, plugin, and doc improvement counts.

1. **Fork** the repo and create a branch
2. Add a template (see [docs/templates.md](docs/templates.md)) or a feature
3. Run `pnpm typecheck` and `pnpm test`
4. Open a pull request using the [PR template](.github/PULL_REQUEST_TEMPLATE.md)

> **New template?** Use the [template issue form](.github/ISSUE_TEMPLATE/new_template.yml) or just open a PR with a new entry in `packages/core/src/templates/catalog.ts`.

## 📅 Roadmap

- **AI Agents** — autonomous agents with tools
- **Voice Agents** — phone & voice automations
- **WhatsApp / Telegram / Discord / Slack agents**
- **MCP Integrations** — Model Context Protocol servers
- **Browser Automation & RPA**
- **Computer Vision & Document AI / OCR**
- **Multi-Agent Workflows**

See [docs/roadmap.md](docs/roadmap.md) for the detailed public roadmap and [Enterprise Edition](docs/enterprise.md).

## 💰 Business model

The project is **100% open source (MIT)**. Revenue comes from services around it:

- Enterprise support & SLAs
- Consulting & custom AI automation
- Workflow development
- Managed hosting
- Priority support
- Training

## 📄 License

[MIT](LICENSE) © FlowEngine AI Contributors

---

<div align="center">
  <sub>Built by the community, for the community. ⚡</sub>
</div>
