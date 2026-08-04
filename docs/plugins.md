# Plugin Development

flowengine plugins extend the platform with **custom node types** (builder palette)
and **custom executors** (runtime). Plugins are plain objects with a `setup`
hook that receives a context.

## Creating a plugin

```ts
import { createPluginManager, type flowenginePlugin } from '@flowengine/core';

const slackPlugin: flowenginePlugin = {
  name: '@flowengine/slack',
  version: '0.1.0',
  description: 'Slack nodes for flowengine',
  setup(ctx) {
    ctx.registerNode({
      type: 'slackMessage',
      label: 'Slack Message',
      description: 'Send a message to a Slack channel',
      category: 'communication',
      icon: 'message-square',
      fields: [
        { key: 'channel', label: 'Channel', type: 'string', required: true },
        { key: 'text', label: 'Message text', type: 'textarea', required: true },
      ],
    });

    ctx.registerExecutor({
      type: 'slackMessage',
      async execute(execCtx) {
        const { channel, text } = execCtx.node.config;
        const token = ctx.env('SLACK_TOKEN');
        const response = await fetch('https://slack.com/api/chat.postMessage', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            channel: String(execCtx.resolveTemplate(channel)),
            text: String(execCtx.resolveTemplate(text)),
          }),
        });
        return response.json();
      },
    });
  },
};
```

## Registering plugins with the engine

```ts
import { createEngine, createPluginManager } from '@flowengine/core';

const executorRegistry = new Map();

const manager = createPluginManager({
  registerNode: (def) => { /* add to palette */ },
  registerExecutor: (exec) => executorRegistry.set(exec.type, exec),
  env: (name) => process.env[name],
});

await manager.register(slackPlugin);

const engine = createEngine({
  executors: [...executorRegistry.values()],
  env: process.env,
});
```

## Node definition fields

| Field | Type | Description |
| --- | --- | --- |
| `type` | string | Unique node type id |
| `label` | string | Display name |
| `description` | string | Tooltip / docs |
| `category` | string | Palette group |
| `icon` | string | Icon key |
| `fields` | NodeFieldSpec[] | Property panel inputs |
| `isTrigger` | boolean | Starts a branch |

`NodeFieldSpec`: `{ key, label, type (string|number|boolean|select|textarea|code|object), required?, placeholder?, options?, default?, help? }`

## Executor API

```ts
interface NodeExecutor {
  type: NodeType;
  execute(ctx: NodeExecuteContext): Promise<unknown>;
}
```

`NodeExecuteContext` exposes:

- `node` — the current node
- `resolveTemplate(str)` — resolves `{{ input.x }}` / `{{ node.n.y }}` / `{{ variables.z }}`
- `getVariable(name)` — read a variable
- `input` — workflow input
- `variables` — merged variables
- `env` — environment map
- `providers` — injected services (DB, email, etc.)
- `nodeOutputs` — outputs from already-executed nodes
- `logs` — structured log accumulator

## Shipping a community plugin

1. Create a folder under `community/` with your package.
2. Publish it to npm as `@flowengine/<name>`.
3. Add a README with setup steps.
4. Open a PR to add it to the plugin registry docs.
