/**
 * flowengine AI — Automation Engine.
 *
 * A typed, pluggable workflow execution engine. Nodes are executed in
 * topological order with built-in support for retries, rate limiting,
 * structured logging, and template-driven node handlers.
 *
 * The engine is dependency-free by design: AI calls and external services
 * are invoked through injectable `NodeExecutor` implementations.
 */

import type {
  ExecutionLogEntry,
  ExecutionResult,
  NodeResult,
  Workflow,
  WorkflowEdge,
  WorkflowNode,
} from '../types/index.js';

export * from './nodes.js';
export * from './plugins.js';
import { resolveProvider, type AiProvider } from '../ai/provider.js';

/* ─────────────────────────── Execution context ─────────────────────────── */

export interface ExecutionContext {
  workflow: Workflow;
  input: Record<string, unknown>;
  variables: Record<string, unknown>;
  env: Record<string, string | undefined>;
  /** Cached outputs per node, keyed by node id. */
  nodeOutputs: Map<string, unknown>;
  logs: ExecutionLogEntry[];
  /** Optional injected providers/services. */
  providers?: Record<string, unknown>;
}

export interface NodeExecuteContext extends ExecutionContext {
  node: WorkflowNode;
  /** Resolve a reference like `{{ nodeId.field }}` against current context. */
  resolveTemplate: (template: unknown) => unknown;
  /** Read a variable by name. */
  getVariable: (name: string) => unknown;
}

export interface NodeExecutor {
  type: WorkflowNode['type'];
  execute(ctx: NodeExecuteContext): Promise<unknown>;
}

/* ─────────────────────────── Reference resolution ─────────────────────────── */

export function resolveReference(
  value: unknown,
  nodeOutputs: Map<string, unknown>,
  variables: Record<string, unknown>,
  input: Record<string, unknown>,
): unknown {
  if (typeof value !== 'string') return value;

  const templateMatch = value.match(/\{\{\s*([^}]+)\s*\}\}/g);
  if (!templateMatch) return value;

  let result = value;
  for (const match of templateMatch) {
    const path = match.slice(2, -2).trim();
    const resolved = resolvePath(path, nodeOutputs, variables, input);
    result = result.replace(match, typeof resolved === 'string' ? resolved : JSON.stringify(resolved));
  }
  return result;
}

function resolvePath(
  path: string,
  nodeOutputs: Map<string, unknown>,
  variables: Record<string, unknown>,
  input: Record<string, unknown>,
): unknown {
  const segments = path.split('.');
  if (segments[0] === 'input') {
    return getNested(input, segments.slice(1));
  }
  if (segments[0] === 'variables') {
    return getNested(variables, segments.slice(1));
  }
  if (segments[0] === 'node') {
    const nodeId = segments[1];
    return getNested(nodeOutputs.get(nodeId ?? ''), segments.slice(2));
  }
  // bare variable
  return getNested(variables, segments);
}

function getNested(obj: unknown, keys: string[]): unknown {
  let current = obj;
  for (const key of keys) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

/* ─────────────────────────── Built-in executors ─────────────────────────── */

function getAiProvider(ctx: NodeExecuteContext): AiProvider {
  const config = ctx.node.config as { provider?: string; apiKeyRef?: string };
  const providerName = config.provider ?? 'openai';
  const apiKey = ctx.env[`${providerName.toUpperCase()}_API_KEY`] ?? ctx.env[config.apiKeyRef ?? ''];
  return resolveProvider({ type: providerName as never, apiKey, model: (ctx.node.config as { model?: string }).model });
}

const builtInExecutors: NodeExecutor[] = [
  {
    type: 'ai',
    execute: async (ctx) => {
      const cfg = ctx.node.config as {
        provider?: string;
        model?: string;
        systemPrompt?: string;
        prompt: string;
        temperature?: number;
        json?: boolean;
      };
      const provider = getAiProvider(ctx);
      const result = await provider.complete({
        messages: [
          ...(cfg.systemPrompt
            ? [{ role: 'system' as const, content: cfg.systemPrompt }]
            : []),
          { role: 'user' as const, content: String(ctx.resolveTemplate(cfg.prompt)) },
        ],
        temperature: cfg.temperature ?? 0.7,
        json: cfg.json,
      });
      return { text: result.text, model: result.model, usage: result.usage };
    },
  },
  {
    type: 'webhook',
    execute: async (ctx) => {
      const cfg = ctx.node.config as { path?: string };
      return { webhookPath: cfg.path ?? '/webhook/default', receivedAt: new Date().toISOString(), payload: ctx.input };
    },
  },
  {
    type: 'apiRequest',
    execute: async (ctx) => {
      const cfg = ctx.node.config as {
        method: string;
        url: string;
        headers?: Record<string, string>;
        body?: unknown;
        auth?: { type: string; tokenRef?: string };
      };
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...Object.fromEntries(
          Object.entries(cfg.headers ?? {}).map(([k, v]) => [k, String(ctx.resolveTemplate(v))]),
        ),
      };
      if (cfg.auth?.type === 'bearer') {
        const token = ctx.env[cfg.auth.tokenRef ?? ''] ?? String(ctx.resolveTemplate(cfg.auth.tokenRef ?? ''));
        headers.Authorization = `Bearer ${token}`;
      }
      const body = cfg.body != null ? JSON.stringify(ctx.resolveTemplate(cfg.body)) : undefined;
      const response = await fetch(String(ctx.resolveTemplate(cfg.url)), {
        method: cfg.method ?? 'GET',
        headers,
        body,
      });
      const text = await response.text();
      let json: unknown = text;
      try {
        json = JSON.parse(text);
      } catch {
        /* keep raw text */
      }
      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }
      return { status: response.status, data: json };
    },
  },
  {
    type: 'database',
    execute: async (ctx) => {
      // Handled via injected executor in apps/api (Prisma).
      const custom = ctx.providers?.database;
      if (custom && typeof custom === 'function') {
        return (custom as (node: WorkflowNode, ctx: ExecutionContext) => Promise<unknown>)(ctx.node, ctx);
      }
      const cfg = ctx.node.config as { query?: string; operation?: string; table?: string };
      return { operation: cfg.operation ?? 'select', table: cfg.table, query: cfg.query, result: ctx.input };
    },
  },
  {
    type: 'email',
    execute: async (ctx) => {
      const custom = ctx.providers?.email;
      if (custom && typeof custom === 'function') {
        return (custom as (node: WorkflowNode, ctx: ExecutionContext) => Promise<unknown>)(ctx.node, ctx);
      }
      const cfg = ctx.node.config as { to?: string; subject?: string; body?: string };
      return {
        to: String(ctx.resolveTemplate(cfg.to ?? '')),
        subject: String(ctx.resolveTemplate(cfg.subject ?? '')),
        body: String(ctx.resolveTemplate(cfg.body ?? '')),
        sent: false,
        note: 'No email provider configured — dry run.',
      };
    },
  },
  {
    type: 'whatsapp',
    execute: async (ctx) => {
      const custom = ctx.providers?.whatsapp;
      if (custom && typeof custom === 'function') {
        return (custom as (node: WorkflowNode, ctx: ExecutionContext) => Promise<unknown>)(ctx.node, ctx);
      }
      const cfg = ctx.node.config as { to?: string; message?: string };
      return {
        to: String(ctx.resolveTemplate(cfg.to ?? '')),
        message: String(ctx.resolveTemplate(cfg.message ?? '')),
        sent: false,
        note: 'No WhatsApp provider configured — dry run.',
      };
    },
  },
  {
    type: 'delay',
    execute: async (ctx) => {
      const cfg = ctx.node.config as { seconds?: number; ms?: number };
      const ms = (cfg.ms ?? (cfg.seconds ?? 0) * 1000) as number;
      if (ms > 0) {
        await new Promise((r) => setTimeout(r, ms));
      }
      return { delayedForMs: ms };
    },
  },
  {
    type: 'condition',
    execute: async (ctx) => {
      const cfg = ctx.node.config as {
        left?: string;
        operator?: 'equals' | 'notEquals' | 'contains' | 'gt' | 'lt' | 'gte' | 'lte' | 'truthy';
        right?: unknown;
      };
      const left = ctx.resolveTemplate(cfg.left ?? '');
      const operator = cfg.operator ?? 'truthy';
      const right = ctx.resolveTemplate(cfg.right);
      let result = false;
      switch (operator) {
        case 'truthy':
          result = Boolean(left);
          break;
        case 'equals':
          result = left === right;
          break;
        case 'notEquals':
          result = left !== right;
          break;
        case 'contains':
          result = String(left).includes(String(right));
          break;
        case 'gt':
          result = Number(left) > Number(right);
          break;
        case 'lt':
          result = Number(left) < Number(right);
          break;
        case 'gte':
          result = Number(left) >= Number(right);
          break;
        case 'lte':
          result = Number(left) <= Number(right);
          break;
      }
      return { condition: result };
    },
  },
  {
    type: 'loop',
    execute: async (ctx) => {
      const cfg = ctx.node.config as { items?: unknown; variableName?: string };
      const items = ctx.resolveTemplate(cfg.items) as unknown[];
      const variableName = cfg.variableName ?? 'item';
      if (!Array.isArray(items)) {
        return { count: 0, items: [] };
      }
      return { count: items.length, variableName, items, array: items };
    },
  },
  {
    type: 'transformData',
    execute: async (ctx) => {
      const cfg = ctx.node.config as { mappings?: Array<{ from?: string; to?: string }> };
      const output: Record<string, unknown> = {};
      for (const mapping of cfg.mappings ?? []) {
        if (mapping.from && mapping.to) {
          output[mapping.to] = ctx.resolveTemplate(mapping.from);
        }
      }
      return output;
    },
  },
  {
    type: 'function',
    execute: async (ctx) => {
      const cfg = ctx.node.config as { code?: string; inputName?: string };
      if (!cfg.code) return { result: null };
      const custom = ctx.providers?.customFunction;
      if (custom && typeof custom === 'function') {
        return { result: await (custom as (code: string, ctx: ExecutionContext) => Promise<unknown>)(cfg.code, ctx) };
      }
      try {
        // eslint-disable-next-line @typescript-eslint/no-implied-eval
        const fn = new Function('input', 'vars', `"use strict"; ${cfg.code}`);
        const value = await fn(ctx.resolveTemplate(cfg.inputName ?? 'input'), ctx.variables);
        return { result: value };
      } catch (error) {
        throw new Error(`Custom function failed: ${(error as Error).message}`);
      }
    },
  },
  {
    type: 'variables',
    execute: async (ctx) => {
      const cfg = ctx.node.config as { values?: Record<string, unknown> };
      return cfg.values ?? {};
    },
  },
  {
    type: 'scheduler',
    execute: async (ctx) => {
      const cfg = ctx.node.config as { cron?: string; timezone?: string };
      return { cron: cfg.cron ?? '* * * * *', timezone: cfg.timezone ?? 'UTC', nextRun: null };
    },
  },
  {
    type: 'trigger',
    execute: async (ctx) => {
      return { triggered: true, payload: ctx.input };
    },
  },
];

/* ─────────────────────────── Retry helper ─────────────────────────── */

async function withRetry<T>(
  fn: () => Promise<T>,
  config: { maxAttempts: number; initialDelayMs: number; maxDelayMs: number },
  log: (message: string, level: 'info' | 'warn' | 'error') => void,
): Promise<T> {
  let attempt = 0;
  let lastError: unknown;
  while (attempt < config.maxAttempts) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      attempt += 1;
      if (attempt >= config.maxAttempts) break;
      const delay = Math.min(config.initialDelayMs * Math.pow(2, attempt - 1), config.maxDelayMs);
      log(`Retrying in ${delay}ms (attempt ${attempt + 1}/${config.maxAttempts})`, 'warn');
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastError;
}

/* ─────────────────────────── Engine ─────────────────────────── */

export interface EngineOptions {
  executors?: NodeExecutor[];
  retry?: { maxAttempts: number; initialDelayMs: number; maxDelayMs: number };
  env?: Record<string, string | undefined>;
  providers?: Record<string, unknown>;
  now?: () => string;
}

export interface Engine {
  execute(workflow: Workflow, input: Record<string, unknown>): Promise<ExecutionResult>;
}

export function createEngine(options: EngineOptions = {}): Engine {
  const executorMap = new Map<string, NodeExecutor>();
  for (const executor of [...builtInExecutors, ...(options.executors ?? [])]) {
    executorMap.set(executor.type, executor);
  }

  const retryConfig = options.retry ?? {
    maxAttempts: 3,
    initialDelayMs: 500,
    maxDelayMs: 10_000,
  };

  async function execute(workflow: Workflow, input: Record<string, unknown>): Promise<ExecutionResult> {
    const now = options.now ?? (() => new Date().toISOString());
    const startedAt = now();
    const logs: ExecutionLogEntry[] = [];
    const nodeOutputs = new Map<string, unknown>();
    const nodeResults: Record<string, NodeResult> = {};
    const variables = { ...(workflow.variables ?? {}), ...input };

    const context: ExecutionContext = {
      workflow,
      input,
      variables,
      env: options.env ?? {},
      nodeOutputs,
      logs,
      providers: options.providers,
    };

    log(`Executing workflow "${workflow.name}" (${workflow.nodes.length} nodes)`, 'info');

    const order = topologicalOrder(workflow);
    let status: ExecutionResult['status'] = 'completed';
    let error: string | undefined;

    for (const nodeId of order) {
      const node = workflow.nodes.find((n) => n.id === nodeId);
      if (!node) continue;
      const executor = executorMap.get(node.type);

      if (!executor) {
        const nodeError = `No executor registered for node type "${node.type}"`;
        nodeResults[nodeId] = makeErrorResult(nodeError, startedAt, now);
        log(nodeError, 'error', nodeId);
        status = 'failed';
        error = nodeError;
        break;
      }

      const nodeStart = now();
      log(`Running node "${node.name}" (${node.type})`, 'info', nodeId);

      try {
        const output = await withRetry(
          () =>
            executor.execute({
              ...context,
              node,
              resolveTemplate: (t) => resolveReference(t, nodeOutputs, variables, input),
              getVariable: (name) => variables[name],
            }),
          retryConfig,
          (message, level) => log(message, level, nodeId),
        );
        nodeOutputs.set(nodeId, output);
        nodeResults[nodeId] = {
          status: 'success',
          output,
          startedAt: nodeStart,
          finishedAt: now(),
          durationMs: Date.parse(now()) - Date.parse(nodeStart),
          attempts: 1,
        };
        log(`Node "${node.name}" completed`, 'info', nodeId);
      } catch (nodeError) {
        const message = (nodeError as Error).message ?? String(nodeError);
        nodeResults[nodeId] = makeErrorResult(message, nodeStart, now);
        log(`Node "${node.name}" failed: ${message}`, 'error', nodeId);
        status = 'failed';
        error = message;
        break;
      }
    }

    if (status === 'completed') {
      log('Workflow completed', 'info');
    }

    const finishedAt = now();
    return {
      id: crypto.randomUUID(),
      workflowId: workflow.id,
      status,
      startedAt,
      finishedAt,
      durationMs: Date.parse(finishedAt) - Date.parse(startedAt),
      input,
      output: Object.fromEntries(nodeOutputs),
      nodeResults,
      logs,
      ...(error ? { error } : {}),
    };

    function log(message: string, level: ExecutionLogEntry['level'], nodeId?: string) {
      logs.push({ ts: now(), level, nodeId, message });
    }
  }

  return { execute };
}

function makeErrorResult(message: string, startedAt: string, now: () => string): NodeResult {
  return {
    status: 'error',
    error: message,
    startedAt,
    finishedAt: now(),
    durationMs: 0,
    attempts: 1,
  };
}

/** Topologically sort node ids so dependencies run before dependents. */
export function topologicalOrder(workflow: Workflow): string[] {
  const inDegree = new Map<string, number>();
  const adjacency = new Map<string, string[]>();

  for (const node of workflow.nodes) {
    inDegree.set(node.id, 0);
    adjacency.set(node.id, []);
  }

  const byTarget = new Map<string, WorkflowEdge[]>();
  for (const edge of workflow.edges) {
    const list = byTarget.get(edge.target) ?? [];
    list.push(edge);
    byTarget.set(edge.target, list);
  }

  for (const node of workflow.nodes) {
    for (const edge of byTarget.get(node.id) ?? []) {
      if (adjacency.has(edge.source) && inDegree.has(node.id)) {
        adjacency.get(edge.source)!.push(node.id);
        inDegree.set(node.id, (inDegree.get(node.id) ?? 0) + 1);
      }
    }
  }

  const queue = workflow.nodes
    .filter((n) => (inDegree.get(n.id) ?? 0) === 0)
    .map((n) => n.id);
  const order: string[] = [];

  while (queue.length > 0) {
    const id = queue.shift()!;
    order.push(id);
    for (const next of adjacency.get(id) ?? []) {
      inDegree.set(next, (inDegree.get(next) ?? 0) - 1);
      if (inDegree.get(next) === 0) queue.push(next);
    }
  }

  if (order.length !== workflow.nodes.length) {
    // Cycle detected — fall back to insertion order for remaining nodes.
    const visited = new Set(order);
    for (const node of workflow.nodes) {
      if (!visited.has(node.id)) order.push(node.id);
    }
  }

  return order;
}

/* ─────────────────────────── Validation ─────────────────────────── */

export interface ValidationIssue {
  severity: 'error' | 'warning';
  nodeId?: string;
  message: string;
}

export function validateWorkflow(workflow: Workflow): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const ids = new Set(workflow.nodes.map((n) => n.id));

  if (workflow.nodes.length === 0) {
    issues.push({ severity: 'error', message: 'Workflow has no nodes.' });
  }

  for (const node of workflow.nodes) {
    if (node.type === 'ai' && !(node.config as { prompt?: string }).prompt) {
      issues.push({ severity: 'warning', nodeId: node.id, message: 'AI node has no prompt.' });
    }
    if (node.type === 'apiRequest') {
      const cfg = node.config as { url?: string };
      if (!cfg.url) issues.push({ severity: 'error', nodeId: node.id, message: 'API request node has no URL.' });
    }
  }

  for (const edge of workflow.edges) {
    if (!ids.has(edge.source)) {
      issues.push({ severity: 'error', message: `Edge ${edge.id} references missing source node ${edge.source}.` });
    }
    if (!ids.has(edge.target)) {
      issues.push({ severity: 'error', message: `Edge ${edge.id} references missing target node ${edge.target}.` });
    }
  }

  return issues;
}
