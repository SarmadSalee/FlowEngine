# Quick Start

Get a working automation running in under 5 minutes.

## 1. Start the stack

```bash
pnpm install
cp .env.example .env      # set DATABASE_URL + one AI key
pnpm db:migrate && pnpm db:seed
pnpm dev
```

Open http://localhost:5173.

## 2. Run a template from the UI

1. Go to **Templates**.
2. Open **Blog Generator** (or any template).
3. Fill in the inputs (e.g. `topic`).
4. Click **Run this automation**.

You'll see the execution result with per-node outputs and timing.

## 3. Run a template from the API

```bash
curl -X POST http://localhost:4000/api/v1/templates/blog-generator/run \
  -H 'Content-Type: application/json' \
  -d '{"topic":"AI automation for agencies"}'
```

## 4. Generate a workflow from natural language

```bash
curl -X POST http://localhost:4000/api/v1/ai/generate-workflow \
  -H 'Content-Type: application/json' \
  -d '{"request":"Automatically reply to customer emails and save leads into HubSpot"}'
```

Or open **Dashboard → Generate with AI** in the web app.

## 5. Build your own workflow

1. Open **Builder**.
2. Double-click nodes from the palette to add them.
3. Connect nodes using the **Connect** button on each node.
4. Configure node properties on the right panel.
5. Hit **Run**.

## 6. Use the SDK

```ts
import { flowengine } from '@flowengine/sdk';

const ff = new flowengine({ apiUrl: 'http://localhost:4000' });
const result = await ff.runWorkflow({
  templateSlug: 'invoice-generator',
  payload: { client_name: 'Acme', line_items: [{ desc: 'Setup', qty: 1, price: 120 }] },
});
console.log(result.status, result.durationMs);
```

See [api.md](api.md) and [sdk docs](../sdk/README.md) for details.
