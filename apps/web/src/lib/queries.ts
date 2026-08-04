import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, type TemplateListParams } from '@/lib/api';
import type { AutomationTemplate } from '@flowengine/core';

export function useTemplates(params: TemplateListParams = {}) {
  return useQuery({
    queryKey: ['templates', params],
    queryFn: () => api.templates.list(params),
    placeholderData: (prev) => prev,
  });
}

export function usePopularTemplates() {
  return useQuery({
    queryKey: ['templates', 'popular'],
    queryFn: () => api.templates.popular(),
    placeholderData: (prev) => prev,
  });
}

export function useTemplate(slug: string | undefined) {
  return useQuery({
    queryKey: ['templates', slug],
    queryFn: () => api.templates.get(slug!),
    enabled: Boolean(slug),
    placeholderData: (prev) => prev,
  });
}

export function useRunTemplate(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => api.templates.run(slug, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['executions'] });
      queryClient.invalidateQueries({ queryKey: ['usage'] });
    },
  });
}

export function useWorkflows() {
  return useQuery({
    queryKey: ['workflows'],
    queryFn: () => api.workflows.list(),
    placeholderData: (prev) => prev,
  });
}

export function useCreateWorkflow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; description?: string; definition?: unknown }) =>
      api.workflows.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['workflows'] }),
  });
}

export function useExecutions() {
  return useQuery({
    queryKey: ['executions'],
    queryFn: () => api.executions.list(),
    placeholderData: (prev) => prev,
  });
}

export function useUsage() {
  return useQuery({
    queryKey: ['usage'],
    queryFn: () => api.usage.get(),
    placeholderData: (prev) => prev,
  });
}

export function useMeta() {
  return useQuery({
    queryKey: ['meta'],
    queryFn: () => api.meta.get(),
    placeholderData: { templates: 49, executions: 12000, name: 'FlowEngine AI', version: '0.1.0' },
  });
}

export function useGenerateWorkflow() {
  return useMutation({
    mutationFn: (request: string) => api.ai.generateWorkflow(request),
  });
}

export function useAssistant() {
  return useMutation({
    mutationFn: (query: string) => api.assistant.ask(query),
  });
}

export type { AutomationTemplate };
