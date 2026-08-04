/**
 * FlowEngine AI — TypeScript SDK.
 *
 * Typed client for the FlowEngine REST API. Zero-config friendly:
 * `new FlowEngine({ apiUrl, apiKey })`.
 */

import type {
  AutomationTemplate,
  ExecutionResult,
  UsageStats,
  Workflow,
} from '@flowengine/core';

export interface FlowEngineClientOptions {
  apiUrl?: string;
  apiKey?: string;
  fetch?: typeof fetch;
}

export interface RunWorkflowInput {
  workflowId?: string;
  payload?: Record<string, unknown>;
  templateSlug?: string;
}

export interface GenerateWorkflowResult {
  workflow: Workflow;
  name: string;
  description?: string;
}

export class FlowEngineError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'FlowEngineError';
  }
}

export class FlowEngine {
  private readonly apiUrl: string;
  private readonly apiKey?: string;
  private readonly fetchFn: typeof fetch;

  constructor(options: FlowEngineClientOptions = {}) {
    this.apiUrl = (options.apiUrl ?? 'http://localhost:4000').replace(/\/$/, '');
    this.apiKey = options.apiKey;
    this.fetchFn = options.fetch ?? (globalThis.fetch as typeof fetch);
  }

  async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    };
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }
    const response = await this.fetchFn(`${this.apiUrl}${path}`, { ...init, headers });

    if (!response.ok) {
      let detail: { error?: string; code?: string } = {};
      try {
        detail = (await response.json()) as { error?: string; code?: string };
      } catch {
        /* ignore body parse errors */
      }
      throw new FlowEngineError(detail.error ?? `Request failed with status ${response.status}`, response.status, detail.code);
    }

    return (await response.json()) as T;
  }

  /* ─────────── Templates ─────────── */

  listTemplates(params: { category?: string; industry?: string; query?: string } = {}): Promise<AutomationTemplate[]> {
    const q = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][],
    ).toString();
    return this.request<AutomationTemplate[]>(`/api/v1/templates${q ? `?${q}` : ''}`);
  }

  getTemplate(slug: string): Promise<AutomationTemplate> {
    return this.request<AutomationTemplate>(`/api/v1/templates/${slug}`);
  }

  popularTemplates(limit = 10): Promise<AutomationTemplate[]> {
    return this.request<AutomationTemplate[]>(`/api/v1/templates/popular?limit=${limit}`);
  }

  /* ─────────── Workflows ─────────── */

  listWorkflows(): Promise<Workflow[]> {
    return this.request<Workflow[]>('/api/v1/workflows');
  }

  getWorkflow(id: string): Promise<Workflow> {
    return this.request<Workflow>(`/api/v1/workflows/${id}`);
  }

  createWorkflow(input: {
    name: string;
    description?: string;
    nodes?: Workflow['nodes'];
    edges?: Workflow['edges'];
    definition?: Workflow;
    triggerType?: string;
    cron?: string;
  }): Promise<Workflow> {
    return this.request<Workflow>('/api/v1/workflows', {
      method: 'POST',
      body: JSON.stringify({
        name: input.name,
        description: input.description,
        definition: input.definition ?? { nodes: input.nodes ?? [], edges: input.edges ?? [] },
        triggerType: input.triggerType,
        cron: input.cron,
      }),
    });
  }

  runWorkflow(input: RunWorkflowInput): Promise<ExecutionResult> {
    const path = input.templateSlug
      ? `/api/v1/templates/${input.templateSlug}/run`
      : `/api/v1/workflows/${input.workflowId}/run`;
    return this.request<ExecutionResult>(path, {
      method: 'POST',
      body: JSON.stringify({ payload: input.payload ?? {} }),
    });
  }

  listExecutions(workflowId?: string): Promise<ExecutionResult[]> {
    return this.request<ExecutionResult[]>(
      workflowId ? `/api/v1/executions?workflowId=${workflowId}` : '/api/v1/executions',
    );
  }

  getExecution(id: string): Promise<ExecutionResult> {
    return this.request<ExecutionResult>(`/api/v1/executions/${id}`);
  }

  /* ─────────── AI Generation ─────────── */

  generateWorkflow(request: string): Promise<GenerateWorkflowResult> {
    return this.request<GenerateWorkflowResult>('/api/v1/ai/generate-workflow', {
      method: 'POST',
      body: JSON.stringify({ request }),
    });
  }

  /** Natural-language assistant with search across everything. */
  assistant(query: string): Promise<{ answer: string }> {
    return this.request<{ answer: string }>('/api/v1/assistant', {
      method: 'POST',
      body: JSON.stringify({ query }),
    });
  }

  /* ─────────── Usage ─────────── */

  usage(): Promise<UsageStats> {
    return this.request<UsageStats>('/api/v1/usage');
  }
}

export const createClient = (options?: FlowEngineClientOptions) => new FlowEngine(options);

export default FlowEngine;
