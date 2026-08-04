import { FlowEngine } from '@flowengine/sdk';

/**
 * Generate a workflow from natural language via the API.
 * Usage: npx tsx examples/generate-workflow.ts
 */
async function main() {
  const ff = new FlowEngine({ apiUrl: process.env.FLOWENGINE_URL ?? 'http://localhost:4000' });

  const request =
    process.argv[2] ?? 'Automatically reply to customer emails and save leads into HubSpot';

  console.log(`→ Generating workflow from: "${request}"`);
  const result = await ff.generateWorkflow(request);

  console.log(`Generated "${result.name}"`);
  console.log(`  nodes:  ${result.workflow.nodes.length}`);
  console.log(`  edges:  ${result.workflow.edges.length}`);
  console.log(`  trigger: ${JSON.stringify(result.workflow.trigger)}`);
  console.log(`  nodes:`);
  for (const node of result.workflow.nodes) {
    console.log(`    - ${node.id} ${node.type}: ${JSON.stringify(node.config)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
