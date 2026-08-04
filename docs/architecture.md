# FlowEngine AI — Architecture

## System overview

```
┌────────────────────────────┐
│         React Web App      │   React 19 · Vite · Tailwind · shadcn-style
│  Landing / Dashboard /     │   React Query · React Router · Framer Motion
│  Builder / Marketplace /   │
│  Assistant                 │
└────────────┬───────────────┘
             │  REST (JSON)
┌────────────▼───────────────┐
│         Express API        │   Express 5 · TypeScript · Zod
│  /api/v1/* routes          │
│  Better Auth (sessions)    │
└────────────┬───────────────┘
             │  domain logic
┌────────────▼───────────────┐
│      @flowengine/core       │   shared, framework-free
│  Automation Engine         │
│  AI provider adapters      │
│  Template catalog          │
│  Workflow generator        │
└───────┬──────────┬─────────┘
        │          │
┌───────▼───┐  ┌───▼─────────┐
│ PostgreSQL│  │ AI providers│  OpenAI · Claude · Gemini
│ Prisma ORM│  │ OpenRouter  │  DeepSeek · OpenRouter
└───────────┘  └─────────────┘
```

## Monorepo layout

| Path | Responsibility |
| --- | --- |
| `apps/web` | Vite + React 19 frontend (landing, dashboard, builder, marketplace, assistant) |
| `apps/api` | Express REST API, Prisma data layer, Better Auth |
| `packages/core` | Framework-free domain: types, engine, AI adapters, template catalog, workflow generator |
| `sdk` | Typed TypeScript client for the API |
| `templates/` | Community template JSON definitions (validated into the catalog) |
| `docs/` | Documentation |
| `examples/` | Runnable examples using the SDK |
| `community/` | Community plugins and extensions |

## Automation Engine

The engine (`packages/core/src/engine`) executes workflow graphs:

1. **Topological sort** of nodes from the directed graph.
2. Per-node execution by a **NodeExecutor** registered for the node type.
3. **Retry with exponential backoff** per node.
4. Structured **logs** accumulated into the `ExecutionResult`.
5. **Rate limiting** policies defined per template.

References like `{{ node.n2.text }}`, `{{ input.field }}`, and `{{ variables.name }}`
are resolved against the execution context before a node runs.

### Node types

`trigger`, `scheduler`, `webhook`, `ai`, `apiRequest`, `database`, `email`,
`whatsapp`, `delay`, `condition`, `loop`, `transformData`, `function`,
`variables`.

See [nodes.md](nodes.md) for each node's configuration schema.

## AI integration

`packages/core/src/ai/provider.ts` defines a single `AiProvider` interface:

```ts
interface AiProvider {
  complete(request: AiCompletionRequest): Promise<AiCompletionResult>;
}
```

Built-in adapters: **OpenAI**, **Anthropic**, **Google Gemini**, **DeepSeek**,
**OpenRouter**. Providers are resolved by name from environment keys
(`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, …).

The **workflow generator** (`ai/workflow-generator.ts`) prompts an LLM with a
strict JSON schema and validates output with Zod before returning a `Workflow`.

## Plugin system

Plugins extend the engine with custom node definitions (builder palette) and
executors (runtime). See [plugins.md](plugins.md).

## Data model

```prisma
User ──┬── Account / Session / ApiKey
       ├── Workspace ── WorkspaceUser
       ├── Workflow ── Execution ── UsageRecord
       ├── Favorite
       └── MarketplaceItem   (community template)
```

See `apps/api/prisma/schema.prisma` for the full schema.

## Deployment

- **Local** — `pnpm dev` (web :5173, api :4000)
- **Docker** — `docker compose up -d`
- **CI** — GitHub Actions (lint → test → build, Docker images on tags)
- **Vercel** — web static hosting + `/api` rewrite
- **Railway** — API + managed Postgres

See [installation.md](installation.md) and [api.md](api.md).
