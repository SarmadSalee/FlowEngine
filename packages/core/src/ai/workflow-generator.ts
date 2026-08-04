/**
 * flowengine AI — Natural-language workflow generator.
 *
 * Given a natural-language request, an LLM produces a structured workflow
 * definition (nodes + edges + config + prompts). The generator parses and
 * validates the LLM output against our Zod schema, so invalid outputs are
 * caught gracefully.
 */

import { z } from 'zod';
import type { AiProvider } from '../ai/provider.js';
import type { Workflow, WorkflowNode } from '../types/index.js';
import { NODE_TYPES } from '../types/index.js';

const generatedNodeSchema = z.object({
  id: z.string(),
  type: z.enum(NODE_TYPES),
  name: z.string().optional(),
  config: z.record(z.unknown()).default({}),
  position: z.object({ x: z.number(), y: z.number() }).default({ x: 0, y: 0 }),
  inputs: z.array(z.unknown()).default([]),
  outputs: z.array(z.unknown()).default([]),
});

const generatedEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  sourcePort: z.string().default('out'),
  target: z.string(),
  targetPort: z.string().default('in'),
});

const generatedWorkflowSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  nodes: z.array(generatedNodeSchema).default([]),
  edges: z.array(generatedEdgeSchema).default([]),
  trigger: z
    .object({
      type: z.enum(['manual', 'webhook', 'schedule', 'event']),
      cron: z.string().optional(),
      path: z.string().optional(),
      active: z.boolean().default(true),
    })
    .optional(),
  variables: z.record(z.unknown()).optional(),
});

const SYSTEM_PROMPT = `You are flowengine AI, an automation workflow architect. You convert natural-language
automation requests into valid JSON workflow definitions.

Node types available:
- trigger: manual entry point
- webhook: receive external HTTP payload
- scheduler: run on a cron schedule (config.cron)
- apiRequest: call an external HTTP API (config.method, config.url, config.headers, config.body)
- database: query or write to a database (config.operation, config.table)
- ai: run an LLM prompt (config.provider, config.model, config.prompt, config.systemPrompt, config.json)
- email: send an email (config.to, config.subject, config.body)
- whatsapp: send a WhatsApp message (config.to, config.message)
- delay: wait (config.seconds or config.ms)
- condition: branch (config.left, config.operator in equals|notEquals|contains|gt|lt|gte|lte, config.right)
- loop: iterate (config.items)
- transformData: map fields (config.mappings: [{from,to}])
- function: run a code snippet (config.code)
- variables: declare variables (config.values)

Rules:
- Return ONLY valid JSON matching this shape:
  { "name": string, "description": string, "nodes": [{id,type,name,config}], "edges": [{id,source,sourcePort,target,targetPort}], "trigger": {type,cron?,path?,active} }
- Give each node a unique id like "n1", "n2", ...
- Use template references like {{ input.field }} and {{ node.n1.output }} to wire data between nodes.
- Prefer minimal node graphs. A typical automation is 3-6 nodes.
- For AI nodes, default provider to "openai", model to "gpt-4o-mini".
- sourcePort/targetPort default to "out"/"in".`;

const OUTPUT_SCHEMA = generatedWorkflowSchema;

export interface GeneratedWorkflow {
  workflow: Workflow;
  name: string;
  description?: string;
}

export interface GenerateOptions {
  provider?: AiProvider;
  /** Raw text to generate from. */
  request: string;
}

export class WorkflowGenerationError extends Error {}

/**
 * Generates a workflow from a natural-language request using the provided
 * AI provider. The provider is responsible for returning parseable JSON.
 */
export async function generateWorkflowFromPrompt(
  options: GenerateOptions,
): Promise<GeneratedWorkflow> {
  const { provider, request } = options;
  if (!provider) {
    throw new WorkflowGenerationError('An AI provider is required to generate workflows.');
  }

  const result = await provider.complete({
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: request },
    ],
    temperature: 0.2,
    json: true,
  });

  const raw = extractJson(result.text);
  if (!raw) {
    throw new WorkflowGenerationError('The AI did not return valid JSON.');
  }

  const parsed = OUTPUT_SCHEMA.safeParse(raw);
  if (!parsed.success) {
    throw new WorkflowGenerationError(`Generated workflow is invalid: ${parsed.error.message}`);
  }

  const data = parsed.data;
  const now = new Date().toISOString();
  const nodes: WorkflowNode[] = (data.nodes ?? []).map((n, i) => ({
    id: n.id ?? `n${i + 1}`,
    type: n.type,
    name: n.name ?? n.type,
    position: n.position ?? { x: 0, y: i * 120 },
    config: n.config ?? {},
    inputs: n.inputs as WorkflowNode['inputs'],
    outputs: n.outputs as WorkflowNode['outputs'],
  }));

  const workflow: Workflow = {
    id: crypto.randomUUID(),
    slug: slugifyName(data.name),
    name: data.name,
    description: data.description,
    version: 1,
    nodes,
    edges: data.edges ?? [],
    trigger: data.trigger,
    variables: {},
    createdAt: now,
    updatedAt: now,
  };

  return { workflow, name: data.name, description: data.description };
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    /* fall through */
  }
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced?.[1]) {
    try {
      return JSON.parse(fenced[1]);
    } catch {
      /* fall through */
    }
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    try {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    } catch {
      /* fall through */
    }
  }
  return null;
}

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
