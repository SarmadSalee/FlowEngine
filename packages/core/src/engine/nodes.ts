/**
 * flowengine AI — Node registry.
 *
 * Declarative metadata for every node type available in the visual Template
 * Builder. Drives the palette, property panels, and validation in both the
 * web UI and API.
 */

import type { NodeType } from '../types/index.js';

export interface NodeCategory {
  id: string;
  label: string;
  color: string;
}

export interface NodeFieldSpec {
  key: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'select' | 'textarea' | 'code' | 'object';
  required?: boolean;
  placeholder?: string;
  options?: string[];
  default?: unknown;
  help?: string;
}

export interface NodeDefinition {
  type: NodeType;
  label: string;
  description: string;
  category: NodeCategory['id'];
  icon: string;
  fields: NodeFieldSpec[];
  /** Whether the node has a trigger output (i.e., starts a branch). */
  isTrigger?: boolean;
}

export const NODE_CATEGORIES: NodeCategory[] = [
  { id: 'triggers', label: 'Triggers', color: '#6366f1' },
  { id: 'ai', label: 'AI', color: '#a855f7' },
  { id: 'data', label: 'Data', color: '#06b6d4' },
  { id: 'communication', label: 'Communication', color: '#f59e0b' },
  { id: 'logic', label: 'Logic', color: '#10b981' },
];

export const NODE_DEFINITIONS: NodeDefinition[] = [
  {
    type: 'trigger',
    label: 'Trigger',
    description: 'Manual entry point for running a workflow.',
    category: 'triggers',
    icon: 'zap',
    isTrigger: true,
    fields: [],
  },
  {
    type: 'scheduler',
    label: 'Scheduler',
    description: 'Run the workflow on a cron schedule.',
    category: 'triggers',
    icon: 'clock',
    isTrigger: true,
    fields: [
      { key: 'cron', label: 'Cron expression', type: 'string', required: true, placeholder: '0 9 * * 1', help: 'Standard 5-field cron' },
      { key: 'timezone', label: 'Timezone', type: 'string', default: 'UTC' },
    ],
  },
  {
    type: 'webhook',
    label: 'Webhook',
    description: 'Receive an HTTP payload to start the workflow.',
    category: 'triggers',
    icon: 'webhook',
    isTrigger: true,
    fields: [{ key: 'path', label: 'Webhook path', type: 'string', placeholder: '/webhook/custom' }],
  },
  {
    type: 'ai',
    label: 'AI',
    description: 'Run an LLM prompt with any supported provider.',
    category: 'ai',
    icon: 'sparkles',
    fields: [
      { key: 'provider', label: 'Provider', type: 'select', required: true, options: ['openai', 'anthropic', 'google', 'deepseek', 'openrouter'], default: 'openai' },
      { key: 'model', label: 'Model', type: 'string', default: 'gpt-4o-mini' },
      { key: 'systemPrompt', label: 'System prompt', type: 'textarea' },
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, placeholder: 'Summarize: {{ input.text }}' },
      { key: 'temperature', label: 'Temperature', type: 'number', default: 0.7 },
      { key: 'json', label: 'JSON output', type: 'boolean', default: false },
    ],
  },
  {
    type: 'apiRequest',
    label: 'API Request',
    description: 'Call any HTTP API.',
    category: 'data',
    icon: 'globe',
    fields: [
      { key: 'method', label: 'Method', type: 'select', options: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], default: 'GET' },
      { key: 'url', label: 'URL', type: 'string', required: true, placeholder: 'https://api.example.com/v1/resource' },
      { key: 'headers', label: 'Headers (JSON)', type: 'object' },
      { key: 'body', label: 'Body (JSON)', type: 'object' },
    ],
  },
  {
    type: 'database',
    label: 'Database',
    description: 'Query or write to your connected database.',
    category: 'data',
    icon: 'database',
    fields: [
      { key: 'operation', label: 'Operation', type: 'select', options: ['select', 'insert', 'update', 'delete', 'vector_search'], default: 'select' },
      { key: 'table', label: 'Table', type: 'string' },
    ],
  },
  {
    type: 'transformData',
    label: 'Transform Data',
    description: 'Map and reshape data between nodes.',
    category: 'data',
    icon: 'git-merge',
    fields: [
      { key: 'mappings', label: 'Field mappings', type: 'object', help: 'JSON object of { to: "{{ source }}" } mappings' },
    ],
  },
  {
    type: 'variables',
    label: 'Variables',
    description: 'Define reusable variables.',
    category: 'data',
    icon: 'braces',
    fields: [{ key: 'values', label: 'Variables (JSON)', type: 'object' }],
  },
  {
    type: 'email',
    label: 'Email',
    description: 'Send an email through the configured provider.',
    category: 'communication',
    icon: 'mail',
    fields: [
      { key: 'to', label: 'To', type: 'string', required: true, placeholder: 'user@example.com' },
      { key: 'subject', label: 'Subject', type: 'string' },
      { key: 'body', label: 'Body', type: 'textarea' },
    ],
  },
  {
    type: 'whatsapp',
    label: 'WhatsApp',
    description: 'Send a WhatsApp message.',
    category: 'communication',
    icon: 'message-circle',
    fields: [
      { key: 'to', label: 'To', type: 'string', required: true },
      { key: 'message', label: 'Message', type: 'textarea' },
    ],
  },
  {
    type: 'delay',
    label: 'Delay',
    description: 'Wait before continuing.',
    category: 'logic',
    icon: 'timer',
    fields: [
      { key: 'seconds', label: 'Seconds', type: 'number', default: 0 },
      { key: 'ms', label: 'Milliseconds', type: 'number', default: 0 },
    ],
  },
  {
    type: 'condition',
    label: 'Condition',
    description: 'Branch the workflow on a condition.',
    category: 'logic',
    icon: 'git-branch',
    fields: [
      { key: 'left', label: 'Left value', type: 'string', placeholder: '{{ node.n1.score }}' },
      { key: 'operator', label: 'Operator', type: 'select', options: ['equals', 'notEquals', 'contains', 'gt', 'lt', 'gte', 'lte', 'truthy'], default: 'truthy' },
      { key: 'right', label: 'Right value', type: 'string' },
    ],
  },
  {
    type: 'loop',
    label: 'Loop',
    description: 'Iterate over an array of items.',
    category: 'logic',
    icon: 'repeat',
    fields: [
      { key: 'items', label: 'Items', type: 'string', placeholder: '{{ node.n1.items }}' },
      { key: 'variableName', label: 'Item variable', type: 'string', default: 'item' },
    ],
  },
  {
    type: 'function',
    label: 'Function',
    description: 'Run a custom JavaScript function.',
    category: 'logic',
    icon: 'code',
    fields: [
      { key: 'code', label: 'JavaScript code', type: 'code', help: 'A function body: return expr' },
      { key: 'inputName', label: 'Input name', type: 'string', default: 'input' },
    ],
  },
];

export function getNodeDefinition(type: NodeType): NodeDefinition | undefined {
  return NODE_DEFINITIONS.find((d) => d.type === type);
}

export function getNodesByCategory(category: string): NodeDefinition[] {
  return NODE_DEFINITIONS.filter((d) => d.category === category);
}
