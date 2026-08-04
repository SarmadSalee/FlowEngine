/**
 * flowengine AI — Core domain types.
 *
 * These types describe the full automation domain:
 * workflows, nodes, templates, execution, marketplace, and AI generation.
 */

import { z } from 'zod';

/* ─────────────────────────── Nodes ─────────────────────────── */

export const NODE_TYPES = [
  'ai',
  'webhook',
  'apiRequest',
  'database',
  'email',
  'whatsapp',
  'delay',
  'condition',
  'loop',
  'transformData',
  'function',
  'variables',
  'scheduler',
  'trigger',
] as const;

export type NodeType = (typeof NODE_TYPES)[number];

export interface NodePosition {
  x: number;
  y: number;
}

export type PortId = string;
export type NodeId = string;

/** A typed input/output port for connecting nodes. */
export interface NodePort {
  id: PortId;
  label: string;
  kind: 'trigger' | 'data';
  schema?: string;
}

/** A node in the workflow graph. */
export interface WorkflowNode {
  id: NodeId;
  type: NodeType;
  name: string;
  position: NodePosition;
  config: Record<string, unknown>;
  inputs: NodePort[];
  outputs: NodePort[];
}

/** A directed edge between two node ports. */
export interface WorkflowEdge {
  id: string;
  source: NodeId;
  sourcePort: PortId;
  target: NodeId;
  targetPort: PortId;
}

/** A full workflow definition. */
export interface Workflow {
  id: string;
  slug: string;
  name: string;
  description?: string;
  version: number;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  trigger?: TriggerConfig;
  variables?: Record<string, unknown>;
  meta?: {
    author?: string;
    category?: string;
    tags?: string[];
    verified?: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export type TriggerType = 'manual' | 'webhook' | 'schedule' | 'event';

export interface TriggerConfig {
  type: TriggerType;
  /** Cron expression for schedule triggers. */
  cron?: string;
  /** Webhook path. */
  path?: string;
  event?: string;
  active: boolean;
}

/* ─────────────────────────── Templates ─────────────────────────── */

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type TemplateIndustry =
  | 'Sales'
  | 'Marketing'
  | 'Customer Support'
  | 'HR'
  | 'Finance'
  | 'Legal'
  | 'Development'
  | 'Operations'
  | 'E-commerce'
  | 'Healthcare'
  | 'Education'
  | 'General';

export type AiModel = 'gpt-4o' | 'gpt-4o-mini' | 'claude-3-5-sonnet' | 'gemini-1.5-pro' | 'deepseek-chat';

export type RequiredApi =
  | 'OpenAI'
  | 'Anthropic'
  | 'Google AI'
  | 'DeepSeek'
  | 'OpenRouter'
  | 'HubSpot'
  | 'Salesforce'
  | 'Stripe'
  | 'Slack'
  | 'Gmail'
  | 'Google Sheets'
  | 'WhatsApp'
  | 'Twilio'
  | 'Zapier'
  | 'Supabase'
  | 'Resend'
  | 'HubSpot CRM'
  | 'SERP API'
  | 'Notion'
  | 'Calendly'
  | 'Xero'
  | 'QuickBooks'
  | 'SendGrid'
  | 'LinkedIn'
  | 'GitHub';

/** A parameter exposed to the user when installing a template. */
export interface TemplateParameter {
  key: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'select' | 'secret';
  required: boolean;
  description?: string;
  default?: unknown;
  options?: string[];
}

export interface TemplateInput {
  key: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'file' | 'array' | 'object';
  required: boolean;
  description?: string;
  default?: unknown;
}

export interface TemplateOutput {
  key: string;
  label: string;
  type: string;
  description?: string;
}

export interface WorkflowStepNode {
  id: string;
  type: NodeType;
  name: string;
  description: string;
  config: Record<string, unknown>;
}

/** A template bundles a workflow plus rich metadata. */
export interface AutomationTemplate {
  id: string;
  slug: string;
  name: string;
  description: string;
  longDescription?: string;
  industry: TemplateIndustry;
  category: string;
  difficulty: Difficulty;
  timeSaved: string;
  estimatedRoi: string;
  requiredApis: RequiredApi[];
  requiredModel: AiModel;
  prompt: string;
  inputs: TemplateInput[];
  outputs: TemplateOutput[];
  parameters: TemplateParameter[];
  workflow: Workflow;
  jsonConfig: Record<string, unknown>;
  apiEndpoints: string[];
  webhookSupport: boolean;
  errorHandling: {
    retries: number;
    backoff: 'exponential' | 'linear' | 'none';
    fallback?: string;
  };
  rateLimiting: {
    perMinute: number;
    strategy: 'token-bucket' | 'fixed-window' | 'sliding-window';
  };
  retryStrategy: {
    maxAttempts: number;
    initialDelayMs: number;
    maxDelayMs: number;
  };
  monitoring: {
    alerts: boolean;
    metrics: string[];
    logs: boolean;
  };
  diagram?: string[];
  verified?: boolean;
  author?: string;
  tags?: string[];
  stars: number;
  downloads: number;
  createdAt: string;
  updatedAt: string;
}

/* ─────────────────────────── Execution ─────────────────────────── */

export type ExecutionStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface ExecutionLogEntry {
  ts: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  nodeId?: NodeId;
  message: string;
  data?: unknown;
}

export interface ExecutionResult {
  id: string;
  workflowId: string;
  status: ExecutionStatus;
  startedAt: string;
  finishedAt?: string;
  durationMs?: number;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  nodeResults: Record<NodeId, NodeResult>;
  logs: ExecutionLogEntry[];
  error?: string;
}

export interface NodeResult {
  status: 'success' | 'error' | 'skipped';
  output?: unknown;
  error?: string;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  attempts: number;
}

/* ─────────────────────────── Marketplace ─────────────────────────── */

export interface MarketplaceItem {
  id: string;
  templateId: string;
  authorId: string;
  authorName: string;
  verified: boolean;
  rating: number;
  ratingCount: number;
  downloads: number;
  createdAt: string;
  updatedAt: string;
}

/* ─────────────────────────── Usage & Favorites ─────────────────────────── */

export interface UsageStats {
  executions: number;
  successful: number;
  failed: number;
  tokensUsed: number;
  creditsUsed: number;
}

/* ─────────────────────────── AI Generation ─────────────────────────── */

export interface AiProviderConfig {
  type: 'openai' | 'anthropic' | 'google' | 'deepseek' | 'openrouter';
  apiKey?: string;
  model?: string;
  baseUrl?: string;
}

export interface AiMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AiCompletionRequest {
  messages: AiMessage[];
  temperature?: number;
  maxTokens?: number;
  json?: boolean;
}

export interface AiCompletionResult {
  text: string;
  model: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
}

/* ─────────────────────────── Zod schemas ─────────────────────────── */

export const workflowNodeSchema = z.object({
  id: z.string(),
  type: z.enum(NODE_TYPES),
  name: z.string(),
  position: z.object({ x: z.number(), y: z.number() }),
  config: z.record(z.unknown()),
  inputs: z.array(z.unknown()).default([]),
  outputs: z.array(z.unknown()).default([]),
});

export const workflowEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  sourcePort: z.string(),
  target: z.string(),
  targetPort: z.string(),
});

export const workflowSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string().optional(),
  version: z.number().default(1),
  nodes: z.array(workflowNodeSchema).default([]),
  edges: z.array(workflowEdgeSchema).default([]),
  trigger: z.unknown().optional(),
  variables: z.record(z.unknown()).optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const templateSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  industry: z.string(),
  category: z.string(),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  timeSaved: z.string(),
  estimatedRoi: z.string(),
  requiredApis: z.array(z.string()),
  requiredModel: z.string(),
  prompt: z.string(),
  parameters: z.array(z.unknown()).default([]),
  workflow: workflowSchema,
});

/* ─────────────────────────── Re-exports ─────────────────────────── */

export type { z };
