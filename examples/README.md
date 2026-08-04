# Examples

Runnable examples using the flowengine SDK and engine.

## Prerequisites

```bash
pnpm install
cp .env.example ../.env   # set DATABASE_URL + one AI key
pnpm db:push && pnpm db:seed
pnpm dev
```

## Example scripts

| File | What it shows |
| --- | --- |
| `run-template.ts` | Run a catalog template with inputs via the SDK |
| `generate-workflow.ts` | Generate a workflow from natural language |
| `execute-engine.ts` | Execute a workflow directly with the engine (no server) |
| `plugin.ts` | Register a custom plugin and node executor |

Run any example with:

```bash
npx tsx examples/run-template.ts
```
