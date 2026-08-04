# Contributing to FlowEngine AI

Thanks for helping build the largest open-source collection of AI automation templates! 🚀

## Getting started

1. **Fork** this repository.
2. Create a feature branch: `git checkout -b feat/my-template` or `fix/...`.
3. Install deps: `pnpm install`.
4. Copy `.env.example` → `.env` and set `DATABASE_URL` + at least one AI key.
5. Run the dev stack: `pnpm dev`.

## Development workflow

```bash
pnpm dev            # web + api in watch mode
pnpm typecheck      # strict TS across all packages
pnpm test           # unit tests (engine + catalog)
pnpm run build      # production builds
```

## What can you contribute?

| Contribution | Where | Guide |
| --- | --- | --- |
| **New template** | `packages/core/src/templates/catalog.ts` | [templates.md](templates.md) |
| **New node type** | `packages/core/src/engine/nodes.ts` + `packages/core/src/engine/index.ts` | [nodes.md](nodes.md) |
| **New AI provider** | `packages/core/src/ai/provider.ts` | [architecture.md](architecture.md) |
| **Plugin** | `community/` + `packages/core/src/engine/plugins.ts` | [plugins.md](plugins.md) |
| **Bug fix / feature** | any `apps/` package | — |
| **Docs** | `docs/`, `README.md` | — |

## Template contribution checklist

Every template must include:

- [ ] `name`, `description`, `longDescription`
- [ ] `industry`, `category`, `difficulty`
- [ ] `timeSaved`, `estimatedRoi`
- [ ] `requiredApis`, `requiredModel`
- [ ] `prompt` (example prompt)
- [ ] `inputs`, `outputs`, `parameters`
- [ ] `workflow` (runnable graph: nodes + edges + trigger)
- [ ] `jsonConfig`
- [ ] `apiEndpoints`, `webhookSupport`
- [ ] `errorHandling`, `rateLimiting`, `retryStrategy`, `monitoring`

> Tip: copy an existing template in the catalog and adapt it — the tests in
> `packages/core/src/__tests__/core.test.ts` verify every field is present.

## Commit conventions

We use [Conventional Commits](https://www.conventionalcommits.org):

- `feat: add invoice-generator template`
- `fix(engine): correct condition operator handling`
- `docs: expand plugin guide`
- `test: cover loop node`

## Pull requests

- Use the [PR template](/.github/PULL_REQUEST_TEMPLATE.md).
- Keep PRs focused; one template or one concern per PR.
- Reference the issue: `Closes #123`.
- Ensure `pnpm typecheck` and `pnpm test` pass locally.

## Code of conduct

Please read [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md). Be kind, be respectful.

## Review process

- Core team reviews within ~48h.
- New templates are smoke-tested (graph validates, executes dry-run).
- Verified creators get a marketplace badge after 3+ accepted contributions.
