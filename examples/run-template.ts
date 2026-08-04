import { FlowEngine } from '@flowengine/sdk';

/**
 * Run a catalog template with inputs via the SDK.
 * Usage: npx tsx examples/run-template.ts
 */
async function main() {
  const ff = new FlowEngine({ apiUrl: process.env.FLOWENGINE_URL ?? 'http://localhost:4000' });

  const slug = process.argv[2] ?? 'blog-generator';
  console.log(`→ Running template: ${slug}`);

  const result = await ff.runWorkflow({
    templateSlug: slug,
    payload: {
      topic: 'AI automation for small business',
      audience: 'founders',
    },
  });

  console.log(`Status: ${result.status} (${result.durationMs}ms)`);
  if (result.error) {
    console.error(`Error: ${result.error}`);
  }
  for (const [nodeId, nodeResult] of Object.entries(result.nodeResults)) {
    console.log(`  node ${nodeId}: ${nodeResult.status}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
