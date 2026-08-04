# Automation Engine

The engine executes typed workflow graphs with production-grade reliability.

## Execution flow

1. **Validate** the workflow (`validateWorkflow`).
2. **Topologically sort** nodes so dependencies run first.
3. For each node, dispatch to its registered **executor**.
4. Expand `{{ references }}` before execution.
5. On error: retry with exponential backoff, then fail with structured logs.

## References

| Syntax | Meaning |
| --- | --- |
| `{{ input.field }}` | Workflow input |
| `{{ node.n2.text }}` | Output of node `n2` |
| `{{ variables.name }}` | Variable value |
| `{{ name }}` | Shorthand for a variable |

## Retry strategy

Each template declares:

```ts
retryStrategy: {
  maxAttempts: 3,
  initialDelayMs: 500,
  maxDelayMs: 10000,   // exponential backoff cap
}
```

The engine applies backoff per node: `delay = min(initialDelay * 2^attempt, maxDelay)`.

## Rate limiting

```ts
rateLimiting: {
  perMinute: 60,
  strategy: 'token-bucket',  // token-bucket | fixed-window | sliding-window
}
```

Policies are advisory per template; the API layer enforces them via a middleware
when configured.

## Logging & monitoring

Every execution produces:

- Structured `logs` (level, timestamp, nodeId, message)
- Per-node `nodeResults` (status, output, error, duration, attempts)
- Global `status`, `durationMs`, `error`

```json
{
  "status": "failed",
  "logs": [
    { "ts": "...", "level": "info", "nodeId": "n1", "message": "Running node ..." },
    { "ts": "...", "level": "error", "nodeId": "n2", "message": "Node ... failed: Missing API key" }
  ]
}
```

## Using the engine directly

```ts
import { createEngine } from '@flowengine/core';

const engine = createEngine({
  env: { OPENAI_API_KEY: 'sk-...' },
  retry: { maxAttempts: 3, initialDelayMs: 500, maxDelayMs: 10000 },
  providers: {
    email: async (node, ctx) => ({ sent: true, to: node.config.to }),
  },
});

const result = await engine.execute(workflow, { lead_name: 'Ada' });
```

## Custom executors & plugins

See [plugins.md](plugins.md) and [nodes.md](nodes.md).
