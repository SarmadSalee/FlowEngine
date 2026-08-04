import { createEngine } from '@flowengine/core';

/**
 * Execute a workflow directly with the engine — no server required.
 * Usage: npx tsx examples/execute-engine.ts
 */
async function main() {
  const engine = createEngine({
    env: { OPENAI_API_KEY: process.env.OPENAI_API_KEY ?? '' },
    retry: { maxAttempts: 2, initialDelayMs: 500, maxDelayMs: 5000 },
  });

  const workflow = {
    id: 'wf-demo',
    slug: 'demo',
    name: 'Demo',
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    trigger: { type: 'manual', active: true },
    nodes: [
      {
        id: 'n1',
        type: 'variables' as const,
        name: 'Variables',
        position: { x: 40, y: 180 },
        config: { values: { greeting: 'Hello' } },
        inputs: [],
        outputs: [],
      },
      {
        id: 'n2',
        type: 'condition' as const,
        name: 'Is name provided?',
        position: { x: 300, y: 180 },
        config: { left: '{{ input.name }}', operator: 'truthy' },
        inputs: [],
        outputs: [],
      },
      {
        id: 'n3',
        type: 'transformData' as const,
        name: 'Build result',
        position: { x: 560, y: 180 },
        config: { mappings: [{ from: '{{ input.name }}', to: 'name' }] },
        inputs: [],
        outputs: [],
      },
    ],
    edges: [
      { id: 'e1', source: 'n1', sourcePort: 'out', target: 'n2', targetPort: 'in' },
      { id: 'e2', source: 'n2', sourcePort: 'out', target: 'n3', targetPort: 'in' },
    ],
  };

  const result = await engine.execute(workflow, { name: 'Ada' });
  console.log(`Status: ${result.status}`);
  console.log(`Duration: ${result.durationMs}ms`);
  for (const [id, nodeResult] of Object.entries(result.nodeResults)) {
    console.log(`  ${id}: ${nodeResult.status}`, nodeResult.output ?? nodeResult.error);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
