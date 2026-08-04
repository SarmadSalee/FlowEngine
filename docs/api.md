# API Reference

Base URL: `http://localhost:4000`

All routes are versioned under `/api/v1`. Responses are JSON. Errors use
`{ "error": string }`.

## Templates

### `GET /api/v1/templates`

List templates.

Query params: `category`, `industry`, `query`, `sort` (`popular` | `trending` | `newest`), `limit`

```bash
curl "http://localhost:4000/api/v1/templates?category=Sales&sort=popular"
```

### `GET /api/v1/templates/popular` · `GET /api/v1/templates/trending` · `GET /api/v1/templates/newest`

### `GET /api/v1/templates/categories`

Returns category → template count map.

### `GET /api/v1/templates/:slug`

Returns the full template contract (workflow, config, error handling, rate limiting, retry, monitoring).

### `POST /api/v1/templates/:slug/run`

Execute a template.

```bash
curl -X POST http://localhost:4000/api/v1/templates/lead-follow-up/run \
  -H 'Content-Type: application/json' \
  -d '{"lead_name":"Ada","lead_email":"ada@acme.com"}'
```

Returns an `ExecutionResult`:

```json
{
  "id": "...",
  "workflowId": "...",
  "status": "completed",
  "durationMs": 812,
  "output": { "n2": { "text": "..." } },
  "nodeResults": {},
  "logs": []
}
```

### `POST /api/v1/templates/:slug/webhook`

Trigger a webhook-based template with a raw payload.

### `POST /api/v1/templates/:slug/favorite`

Toggle a favorite (auth required).

## Workflows

### `GET /api/v1/workflows` · `GET /api/v1/workflows/:id`

### `POST /api/v1/workflows`

```json
{ "name": "My Flow", "definition": { "nodes": [], "edges": [] }, "triggerType": "manual" }
```

### `PUT /api/v1/workflows/:id`

Update name/definition/active/trigger. Validates the graph on update.

### `POST /api/v1/workflows/:id/run`

Execute a saved workflow: `{ "payload": { ... } }`.

### `DELETE /api/v1/workflows/:id`

## Executions

### `GET /api/v1/executions?workflowId=&status=&limit=`

Execution history.

### `GET /api/v1/executions/:id` · `GET /api/v1/executions/:id/logs`

## Marketplace

### `GET /api/v1/marketplace?category=&sort=trending|newest|downloads`

### `GET /api/v1/marketplace/:templateId`

### `POST /api/v1/marketplace` (auth) — publish a community template

### `POST /api/v1/marketplace/:templateId/star` · `POST /api/v1/marketplace/:templateId/rate` · `POST /api/v1/marketplace/:templateId/download`

## AI

### `POST /api/v1/ai/generate-workflow`

Natural language → workflow.

```json
{ "request": "Automatically reply to customer emails and save leads into HubSpot" }
```

### `POST /api/v1/ai/chat`

Generic chat completion: `{ "messages": [{ "role": "user", "content": "..." }] }`.

## Assistant

### `POST /api/v1/assistant`

`{ "query": "How do I automate invoicing?" }` → `{ "answer": "..." }`.
Falls back to offline keyword search over the catalog when no AI key is configured.

## Usage & meta

### `GET /api/v1/usage`

Aggregated executions, successes, failures, tokens.

### `GET /healthz` · `GET /readyz` · `GET /api/v1/meta`
