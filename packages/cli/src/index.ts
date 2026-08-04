#!/usr/bin/env node
/**
 * FlowForge AI CLI.
 *
 * Commands:
 *   flowforge login <url>             Point the CLI at a FlowForge instance
 *   flowforge templates [category]    List templates
 *   flowforge install <slug>          Install a template as a workflow
 *   flowforge run <slug> [--key=val]  Run a template with inputs
 *   flowforge list                    List workflows
 *   flowforge help                    Show help
 */

import { FlowForge } from '@flowforge/sdk';

const args = process.argv.slice(2);
const command = args[0] ?? 'help';

const apiUrl = process.env.FLOWFORGE_URL ?? 'http://localhost:4000';
const apiKey = process.env.FLOWFORGE_API_KEY;

const client = new FlowForge({ apiUrl, apiKey });

function parseKeyValues(rest: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const arg of rest) {
    const match = arg.match(/^--([^=]+)=(.*)$/);
    if (match) {
      const k = match[1] as string;
      const raw = match[2] ?? '';
      const value = raw === 'true' ? true : raw === 'false' ? false : raw;
      const num = Number(raw);
      out[k] = !Number.isNaN(num) && raw.trim() !== '' ? num : value;
    }
  }
  return out;
}

async function main() {
  switch (command) {
    case 'login': {
      const url = args[1] ?? apiUrl;
      console.log(`FlowForge CLI pointing at ${url}`);
      console.log('Set FLOWFORGE_URL and FLOWFORGE_API_KEY to persist.');
      break;
    }

    case 'templates': {
      const category = args[1];
      const params: { category?: string } = category ? { category } : {};
      const data = await client.listTemplates(params);
      console.log(`${data.length} template(s):`);
      for (const t of data) {
        console.log(`  • ${t.slug.padEnd(32)} ${t.name} [${t.category}] ⭐${t.stars} ⬇${t.downloads}`);
      }
      break;
    }

    case 'install': {
      const slug = args[1];
      if (!slug) {
        console.error('Usage: flowforge install <template-slug> [--name <name>]');
        process.exit(1);
      }
      const rest = args.slice(2);
      const customName = rest.find((a) => a.startsWith('--name='))?.split('=')[1];

      let template;
      try {
        template = await client.getTemplate(slug);
      } catch (err) {
        console.error(`Template "${slug}" not found: ${err instanceof Error ? err.message : String(err)}`);
        process.exit(1);
      }

      const name = customName ?? template.name;
      const workflow = await client.createWorkflow({
        name,
        description: template.description,
        definition: template.workflow,
        triggerType: template.workflow.trigger?.type,
        cron: template.workflow.trigger?.cron,
      });
      console.log(`Installed "${template.name}" as workflow`);
      console.log(`  id:      ${workflow.id}`);
      console.log(`  slug:    ${(workflow as unknown as { slug?: string }).slug ?? template.workflow.slug}`);
      console.log(`  nodes:   ${template.workflow.nodes.length}`);
      console.log(`  edges:   ${template.workflow.edges.length}`);
      console.log(`  run it:  flowforge run ${slug} --key=value`);
      break;
    }

    case 'run': {
      const slug = args[1];
      if (!slug) {
        console.error('Usage: flowforge run <template-slug> [--key=value ...]');
        process.exit(1);
      }
      const payload = parseKeyValues(args.slice(2));
      console.log(`Running ${slug} with payload:`, payload);
      const result = await client.runWorkflow({ templateSlug: slug, payload });
      console.log(`Status: ${result.status} (${result.durationMs}ms)`);
      if (result.error) console.error(`Error: ${result.error}`);
      console.log('Node results:');
      for (const [nodeId, nodeResult] of Object.entries(result.nodeResults)) {
        const status = (nodeResult as { status?: string } | undefined)?.status ?? 'unknown';
        console.log(`  ${nodeId}: ${status}`);
      }
      break;
    }

    case 'list': {
      const data = await client.listWorkflows();
      console.log(`${data.length} workflow(s):`);
      for (const wf of data) {
        const def = (wf as { definition?: { trigger?: { active?: boolean } } }).definition;
        const active = wf.trigger?.active ?? def?.trigger?.active ?? false;
        console.log(`  • ${wf.id}  ${wf.name}  (${active ? 'active' : 'paused'})`);
      }
      break;
    }

    case 'help':
    default:
      console.log(`FlowForge AI CLI

Usage:
  flowforge templates [category]         List templates
  flowforge install <slug> [--name]      Install a template as a workflow
  flowforge run <slug> --key=value       Run a template
  flowforge list                         List workflows
  flowforge login <url>                  Point CLI at an instance
  flowforge help                         Show this help

Environment:
  FLOWFORGE_URL      API base URL (default http://localhost:4000)
  FLOWFORGE_API_KEY  Optional API key
`);
  }
}

main().catch((err) => {
  console.error(`error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});

