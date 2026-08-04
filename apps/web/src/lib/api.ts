import { FlowEngine } from '@flowengine/sdk';
import type { AutomationTemplate, ExecutionResult, Workflow, UsageStats } from '@flowengine/core';

const apiUrl = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

export const client = new FlowEngine({ apiUrl });

export interface TemplateListParams {
  category?: string;
  query?: string;
  sort?: 'popular' | 'trending' | 'newest';
}

export const api = {
  templates: {
    list: (params: TemplateListParams = {}) => client.listTemplates(params),
    get: (slug: string) => client.getTemplate(slug),
    popular: () => client.popularTemplates(12),
    run: (slug: string, payload: Record<string, unknown>) =>
      client.request(`/api/v1/templates/${slug}/run`, {
        method: 'POST',
        body: JSON.stringify({ payload }),
      }) as Promise<ExecutionResult>,
  },
  workflows: {
    list: () => client.listWorkflows(),
    get: (id: string) => client.getWorkflow(id),
    create: (input: { name: string; description?: string; definition?: unknown }) =>
      client.request('/api/v1/workflows', {
        method: 'POST',
        body: JSON.stringify(input),
      }) as Promise<Workflow>,
    update: (id: string, input: Partial<{ name: string; description: string; definition: unknown; active: boolean }>) =>
      client.request(`/api/v1/workflows/${id}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }) as Promise<Workflow>,
    run: (id: string, payload: Record<string, unknown>) =>
      client.request(`/api/v1/workflows/${id}/run`, {
        method: 'POST',
        body: JSON.stringify({ payload }),
      }) as Promise<ExecutionResult>,
  },
  executions: {
    list: () => client.listExecutions(),
  },
  ai: {
    generateWorkflow: (request: string) => client.generateWorkflow(request),
    chat: (messages: Array<{ role: string; content: string }>) =>
      client.request('/api/v1/ai/chat', { method: 'POST', body: JSON.stringify({ messages }) }),
  },
  assistant: {
    ask: (query: string) => client.assistant(query),
  },
  usage: {
    get: () => client.usage(),
  },
  meta: {
    get: () =>
      fetch(`${apiUrl}/api/v1/meta`).then((r) => r.json()) as Promise<{
        templates: number;
        executions: number;
        name: string;
        version: string;
      }>,
  },
};
