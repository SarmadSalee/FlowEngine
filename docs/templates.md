# Template Format

Every flowengine template is a TypeScript object in
`packages/core/src/templates/catalog.ts` (or a JSON file in `templates/`).

## Full contract

```ts
interface AutomationTemplate {
  id: string;
  slug: string;
  name: string;
  description: string;
  longDescription?: string;
  industry: TemplateIndustry;         // Sales, Marketing, ...
  category: string;                    // matches industry or sub-department
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  timeSaved: string;                   // "5 hours/week"
  estimatedRoi: string;                // "30% more replies"
  requiredApis: RequiredApi[];         // ["HubSpot","Gmail","OpenAI"]
  requiredModel: AiModel;              // "gpt-4o-mini"
  prompt: string;                      // example prompt with {{ refs }}
  inputs: TemplateInput[];             // run inputs
  outputs: TemplateOutput[];           // declared outputs
  parameters: TemplateParameter[];     // install-time config
  workflow: Workflow;                  // runnable graph (nodes + edges + trigger)
  jsonConfig: Record<string, unknown>; // template configuration
  apiEndpoints: string[];              // exposed endpoints
  webhookSupport: boolean;
  errorHandling: { retries: number; backoff: 'exponential'|'linear'|'none'; fallback?: string };
  rateLimiting: { perMinute: number; strategy: 'token-bucket'|'fixed-window'|'sliding-window' };
  retryStrategy: { maxAttempts: number; initialDelayMs: number; maxDelayMs: number };
  monitoring: { alerts: boolean; metrics: string[]; logs: boolean };
  diagram?: string[];                  // human-readable flow, e.g. "Webhook → AI → Email"
  verified?: boolean;
  author?: string;
  tags?: string[];
  stars: number;
  downloads: number;
  createdAt: string;
  updatedAt: string;
}
```

## Minimal example

```ts
toTemplate({
  slug: 'my-template',
  name: 'My Template',
  category: 'Operations',
  industry: 'Operations',
  description: 'Does something useful with AI.',
  difficulty: 'Beginner',
  timeSaved: '3 hours/week',
  estimatedRoi: 'Faster outcomes',
  requiredApis: ['OpenAI'],
  requiredModel: 'gpt-4o-mini',
  prompt: 'Do the thing with {{ input.item }}.',
  inputs: [{ key: 'item', label: 'Item', type: 'string', required: true }],
  outputs: [{ key: 'result', label: 'Result', type: 'string' }],
  parameters: [{ key: 'openai_api_key', label: 'OpenAI key', type: 'secret', required: true }],
  jsonConfig: { mode: 'fast' },
  apiEndpoints: ['/api/v1/templates/my-template/run'],
  webhookSupport: false,
  errorHandling: { retries: 2, backoff: 'linear', fallback: 'none' },
  rateLimiting: { perMinute: 30, strategy: 'fixed-window' },
  retryStrategy: { maxAttempts: 2, initialDelayMs: 500, maxDelayMs: 5000 },
  monitoring: { alerts: false, metrics: ['generations'], logs: true },
  workflow: {
    id: 'wf-my-template', slug: 'my-template', name: 'My Template', version: 1,
    createdAt: '', updatedAt: '',
    trigger: { type: 'manual', active: true },
    nodes: [
      { id: 'n1', type: 'trigger', name: 'Trigger', position: { x: 40, y: 180 }, config: {}, inputs: [], outputs: [] },
      { id: 'n2', type: 'ai', name: 'Process', position: { x: 300, y: 180 },
        config: { provider: 'openai', model: 'gpt-4o-mini', prompt: 'Do the thing' }, inputs: [], outputs: [] },
    ],
    edges: [{ id: 'e1', source: 'n1', sourcePort: 'out', target: 'n2', targetPort: 'in' }],
  },
})
```

## Testing

The catalog tests enforce the full contract for every template:

```bash
pnpm --filter @flowengine/core test
```

## JSON templates (community)

Community templates can be plain JSON under `templates/`. The validator accepts
the same shape as `AutomationTemplate`. JSON is convenient for machine-generated
or marketplace-sourced templates.
