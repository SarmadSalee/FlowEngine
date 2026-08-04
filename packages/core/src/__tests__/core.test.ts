import { describe, expect, it } from 'vitest';
import { createEngine, topologicalOrder, validateWorkflow } from '../engine/index.js';
import { templates } from '../templates/catalog.js';
import { getPopularTemplates, getTemplateBySlug, searchTemplates } from '../templates/catalog.js';

describe('topologicalOrder', () => {
  it('orders independent nodes in insertion order', () => {
    const workflow = {
      id: 'w', slug: 'w', name: 'w', version: 1, createdAt: '', updatedAt: '',
      nodes: [
        { id: 'n1', type: 'trigger' as const, name: 't', position: { x: 0, y: 0 }, config: {}, inputs: [], outputs: [] },
        { id: 'n2', type: 'ai' as const, name: 'a', position: { x: 0, y: 0 }, config: {}, inputs: [], outputs: [] },
      ],
      edges: [],
    };
    expect(topologicalOrder(workflow)).toEqual(['n1', 'n2']);
  });

  it('orders dependents after dependencies', () => {
    const workflow = {
      id: 'w', slug: 'w', name: 'w', version: 1, createdAt: '', updatedAt: '',
      nodes: [
        { id: 'a', type: 'ai' as const, name: 'a', position: { x: 0, y: 0 }, config: {}, inputs: [], outputs: [] },
        { id: 'b', type: 'email' as const, name: 'b', position: { x: 0, y: 0 }, config: {}, inputs: [], outputs: [] },
      ],
      edges: [{ id: 'e', source: 'a', sourcePort: 'out', target: 'b', targetPort: 'in' }],
    };
    expect(topologicalOrder(workflow)).toEqual(['a', 'b']);
  });
});

describe('engine', () => {
  it('executes a simple workflow and returns results', async () => {
    const engine = createEngine();
    const result = await engine.execute(
      {
        id: 'w', slug: 'w', name: 'Test', version: 1, createdAt: '', updatedAt: '',
        variables: { greeting: 'hello' },
        nodes: [
          { id: 'n1', type: 'variables', name: 'Vars', position: { x: 0, y: 0 }, config: { values: { greeting: 'hello' } }, inputs: [], outputs: [] },
          { id: 'n2', type: 'ai', name: 'AI', position: { x: 0, y: 0 }, config: { provider: 'openai', prompt: 'Say {{ variables.greeting }}' }, inputs: [], outputs: [] },
        ],
        edges: [{ id: 'e', source: 'n1', sourcePort: 'out', target: 'n2', targetPort: 'in' }],
      },
      { input: 'x' },
    );
    expect(result.status).toBe('failed');
    expect(result.error).toContain('Missing API key');
  });

  it('handles condition nodes', async () => {
    const engine = createEngine();
    const result = await engine.execute(
      {
        id: 'w', slug: 'w', name: 'Cond', version: 1, createdAt: '', updatedAt: '',
        nodes: [
          { id: 'n1', type: 'variables', name: 'V', position: { x: 0, y: 0 }, config: { values: { score: 80 } }, inputs: [], outputs: [] },
          { id: 'n2', type: 'condition', name: 'C', position: { x: 0, y: 0 }, config: { left: '{{ node.n1.score }}', operator: 'gte', right: 70 }, inputs: [], outputs: [] },
        ],
        edges: [],
      },
      {},
    );
    expect(result.status).toBe('completed');
    expect((result.nodeResults['n2']!.output as { condition: boolean }).condition).toBe(true);
  });
});

describe('template catalog', () => {
  it('has templates for every expected category', () => {
    const categories = new Set(templates.map((t) => t.category));
    for (const c of ['Sales', 'Marketing', 'Customer Support', 'HR', 'Finance', 'Legal', 'Development', 'Operations', 'E-commerce', 'Healthcare', 'Education']) {
      expect(categories.has(c), `missing category ${c}`).toBe(true);
    }
  });

  it('every template has the full contract', () => {
    for (const t of templates) {
      expect(t.name).toBeTruthy();
      expect(t.description).toBeTruthy();
      expect(t.industry).toBeTruthy();
      expect(['Beginner', 'Intermediate', 'Advanced']).toContain(t.difficulty);
      expect(t.timeSaved).toBeTruthy();
      expect(t.estimatedRoi).toBeTruthy();
      expect(t.requiredApis.length).toBeGreaterThan(0);
      expect(t.requiredModel).toBeTruthy();
      expect(t.prompt).toBeTruthy();
      expect(t.inputs.length).toBeGreaterThan(0);
      expect(t.outputs.length).toBeGreaterThan(0);
      expect(t.apiEndpoints.length).toBeGreaterThan(0);
      expect(typeof t.webhookSupport).toBe('boolean');
      expect(t.errorHandling.retries).toBeGreaterThanOrEqual(0);
      expect(t.rateLimiting.perMinute).toBeGreaterThan(0);
      expect(t.retryStrategy.maxAttempts).toBeGreaterThan(0);
      expect(t.monitoring).toBeTruthy();
      expect(t.workflow.nodes.length).toBeGreaterThan(0);
    }
  });

  it('returns popular templates sorted by downloads', () => {
    const popular = getPopularTemplates(5);
    expect(popular).toHaveLength(5);
    for (let i = 1; i < popular.length; i++) {
      expect(popular[i - 1]!.downloads).toBeGreaterThanOrEqual(popular[i]!.downloads);
    }
  });

  it('finds templates by slug and searches', () => {
    expect(getTemplateBySlug('blog-generator')).toBeTruthy();
    expect(searchTemplates('invoice').length).toBeGreaterThan(0);
  });
});

describe('validateWorkflow', () => {
  it('flags missing URL on API request nodes', () => {
    const issues = validateWorkflow({
      id: 'w', slug: 'w', name: 'w', version: 1, createdAt: '', updatedAt: '',
      nodes: [
        { id: 'n1', type: 'apiRequest', name: 'API', position: { x: 0, y: 0 }, config: {}, inputs: [], outputs: [] },
      ],
      edges: [],
    });
    expect(issues.some((i) => i.severity === 'error' && i.message.includes('URL'))).toBe(true);
  });

  it('flags edges referencing missing nodes', () => {
    const issues = validateWorkflow({
      id: 'w', slug: 'w', name: 'w', version: 1, createdAt: '', updatedAt: '',
      nodes: [
        { id: 'n1', type: 'trigger', name: 't', position: { x: 0, y: 0 }, config: {}, inputs: [], outputs: [] },
      ],
      edges: [{ id: 'e', source: 'n1', sourcePort: 'out', target: 'missing', targetPort: 'in' }],
    });
    expect(issues.some((i) => i.message.includes('missing'))).toBe(true);
  });
});
