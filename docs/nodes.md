# Custom Node Guide

This guide explains how to build a **new node type** in the flowengine engine.

## 1. Add the node definition

Node definitions live in `packages/core/src/engine/nodes.ts`. They drive the
builder palette and property panel.

```ts
{
  type: 'slackMessage',
  label: 'Slack Message',
  description: 'Send a message to a Slack channel.',
  category: 'communication',
  icon: 'message-square',
  fields: [
    { key: 'channel', label: 'Channel', type: 'string', required: true },
    { key: 'text', label: 'Message text', type: 'textarea', required: true },
  ],
}
```

## 2. Implement the executor

Executors live in `packages/core/src/engine/index.ts` inside `builtInExecutors`.
For a plugin, use the plugin system instead (see [plugins.md](plugins.md)).

```ts
{
  type: 'slackMessage',
  execute: async (ctx) => {
    const { channel, text } = ctx.node.config as { channel?: string; text?: string };
    return {
      channel: String(ctx.resolveTemplate(channel ?? '')),
      text: String(ctx.resolveTemplate(text ?? '')),
      sent: false, // replace with real Slack API call
    };
  },
}
```

## 3. Wire references

Any config field can reference previous outputs:

- `{{ input.field }}` — workflow input
- `{{ node.n2.text }}` — output of node `n2`
- `{{ variables.name }}` — variables

Use `ctx.resolveTemplate(value)` in your executor to expand references.

## 4. Validation

Add validation rules in `validateWorkflow()` so the API rejects broken graphs
early:

```ts
if (node.type === 'slackMessage' && !(node.config as { channel?: string }).channel) {
  issues.push({ severity: 'error', nodeId: node.id, message: 'Slack node requires a channel.' });
}
```

## 5. Update types

Add the new type to `NODE_TYPES` in `packages/core/src/types/index.ts` so it's
typed end-to-end.

## Built-in node reference

| Node | Key config |
| --- | --- |
| `trigger` | — |
| `scheduler` | `cron`, `timezone` |
| `webhook` | `path` |
| `ai` | `provider`, `model`, `prompt`, `systemPrompt`, `temperature`, `json` |
| `apiRequest` | `method`, `url`, `headers`, `body`, `auth` |
| `database` | `operation`, `table` |
| `email` | `to`, `subject`, `body` |
| `whatsapp` | `to`, `message` |
| `delay` | `seconds`, `ms` |
| `condition` | `left`, `operator` (`equals|notEquals|contains|gt|lt|gte|lte|truthy`), `right` |
| `loop` | `items`, `variableName` |
| `transformData` | `mappings` (`[{from,to}]`) |
| `function` | `code`, `inputName` |
| `variables` | `values` |
