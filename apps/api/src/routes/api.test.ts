import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import express from 'express';

// Build fresh mock fns per Prisma model so each route is isolated.
const mocks = vi.hoisted(() => {
  const makeModel = () => ({
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    delete: vi.fn(),
    aggregate: vi.fn(),
    groupBy: vi.fn(),
    count: vi.fn(),
  });
  return {
    makeModel,
    $queryRaw: vi.fn(),
  };
});

vi.mock('../lib/prisma.js', () => ({
  prisma: {
    execution: mocks.makeModel(),
    workflow: mocks.makeModel(),
    marketplaceItem: mocks.makeModel(),
    favorite: mocks.makeModel(),
    usageRecord: mocks.makeModel(),
    $queryRaw: mocks.$queryRaw,
  },
}));

// Better Auth needs a live DB; stub its router so the app can be assembled
// without a database connection.
vi.mock('../routes/auth.js', async () => {
  const { default: expressMod } = await import('express');
  const router = expressMod.Router();
  router.all('*', (_req: express.Request, res: express.Response) => {
    res.status(501).json({ error: 'auth routes not covered in unit tests' });
  });
  return { authRouter: router };
});

import { prisma } from '../lib/prisma.js';
import { createApp } from '../app.js';
import { templates } from '@flowengine/core';

const app = createApp();
const blogSlug = 'blog-generator';

beforeEach(() => {
  vi.clearAllMocks();
  mocks.$queryRaw.mockResolvedValue([{ 1: 1 }]);
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('GET /healthz', () => {
  it('returns ok with uptime', async () => {
    const res = await request(app).get('/healthz');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(typeof res.body.uptime).toBe('number');
  });
});

describe('GET /readyz', () => {
  it('returns ready when the database responds', async () => {
    const res = await request(app).get('/readyz');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ready', database: 'connected' });
  });

  it('returns 503 when the database is unreachable', async () => {
    mocks.$queryRaw.mockRejectedValueOnce(new Error('connection refused'));
    const res = await request(app).get('/readyz');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('not-ready');
  });
});

describe('GET /api/v1/meta', () => {
  it('returns platform stats', async () => {
    vi.mocked(prisma.execution.count).mockResolvedValue(7);
    const res = await request(app).get('/api/v1/meta');
    expect(res.status).toBe(200);
    expect(res.body.templates).toBeGreaterThan(0);
    expect(res.body.executions).toBe(7);
  });
});

describe('GET /api/v1/templates', () => {
  it('lists all templates', async () => {
    const res = await request(app).get('/api/v1/templates');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(templates.length);
    expect(res.body.templates).toHaveLength(templates.length);
  });

  it('filters by category', async () => {
    const res = await request(app).get('/api/v1/templates?category=Sales');
    expect(res.status).toBe(200);
    expect(res.body.templates.every((t: { category: string }) => t.category === 'Sales')).toBe(true);
  });

  it('honors the limit query param', async () => {
    const res = await request(app).get('/api/v1/templates?limit=3');
    expect(res.status).toBe(200);
    expect(res.body.templates).toHaveLength(3);
  });

  it('sorts by popularity', async () => {
    const res = await request(app).get('/api/v1/templates?sort=popular&limit=50');
    const downloads = res.body.templates.map((t: { downloads: number }) => t.downloads);
    for (let i = 1; i < downloads.length; i++) {
      expect(downloads[i - 1]).toBeGreaterThanOrEqual(downloads[i]);
    }
  });
});

describe('GET /api/v1/templates/:slug', () => {
  it('returns a single template', async () => {
    const res = await request(app).get(`/api/v1/templates/${blogSlug}`);
    expect(res.status).toBe(200);
    expect(res.body.slug).toBe(blogSlug);
  });

  it('returns 404 for unknown slugs', async () => {
    const res = await request(app).get('/api/v1/templates/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Template not found');
  });
});

describe('GET /api/v1/templates/*', () => {
  it('popular returns ten templates', async () => {
    const res = await request(app).get('/api/v1/templates/popular');
    expect(res.status).toBe(200);
    expect(res.body.templates).toHaveLength(10);
  });

  it('trending returns ten templates', async () => {
    const res = await request(app).get('/api/v1/templates/trending');
    expect(res.status).toBe(200);
    expect(res.body.templates).toHaveLength(10);
  });

  it('newest returns ten templates', async () => {
    const res = await request(app).get('/api/v1/templates/newest');
    expect(res.status).toBe(200);
    expect(res.body.templates).toHaveLength(10);
  });

  it('categories returns counts for every category', async () => {
    const res = await request(app).get('/api/v1/templates/categories');
    expect(res.status).toBe(200);
    expect(Object.values(res.body.categories as Record<string, number>).length).toBeGreaterThan(0);
  });
});

describe('POST /api/v1/templates/:slug/run', () => {
  it('rejects when required inputs are missing', async () => {
    const res = await request(app).post(`/api/v1/templates/${blogSlug}/run`).send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('topic');
  });

  it('returns 404 for unknown templates', async () => {
    const res = await request(app).post('/api/v1/templates/nope/run').send({ payload: {} });
    expect(res.status).toBe(404);
  });
});

describe('POST /api/v1/templates/:slug/favorite', () => {
  it('requires authentication', async () => {
    const res = await request(app).post(`/api/v1/templates/${blogSlug}/favorite`);
    expect(res.status).toBe(401);
  });
});

describe('GET /api/v1/workflows', () => {
  it('lists workflows', async () => {
    vi.mocked(prisma.workflow.findMany).mockResolvedValue([
      { id: 'wf-1', name: 'Lead Follow-up', slug: 'lead-follow-up', active: true },
    ] as never);
    const res = await request(app).get('/api/v1/workflows');
    expect(res.status).toBe(200);
    expect(res.body.workflows).toHaveLength(1);
  });
});

describe('POST /api/v1/workflows', () => {
  it('requires a name', async () => {
    const res = await request(app).post('/api/v1/workflows').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('name');
  });

  it('creates a workflow', async () => {
    vi.mocked(prisma.workflow.create).mockResolvedValue({
      id: 'wf-1',
      name: 'My Workflow',
      slug: 'my-workflow',
      triggerType: 'manual',
      definition: { nodes: [], edges: [] },
    } as never);
    const res = await request(app).post('/api/v1/workflows').send({ name: 'My Workflow' });
    expect(res.status).toBe(201);
    expect(res.body.slug).toContain('my-workflow');
  });
});

describe('GET /api/v1/workflows/:id', () => {
  it('returns a workflow', async () => {
    vi.mocked(prisma.workflow.findUnique).mockResolvedValue({ id: 'wf-1', name: 'My Workflow' } as never);
    const res = await request(app).get('/api/v1/workflows/wf-1');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe('wf-1');
  });

  it('returns 404 for unknown workflows', async () => {
    vi.mocked(prisma.workflow.findUnique).mockResolvedValue(null);
    const res = await request(app).get('/api/v1/workflows/wf-missing');
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/v1/workflows/:id', () => {
  it('returns 404 when the workflow does not exist', async () => {
    vi.mocked(prisma.workflow.findUnique).mockResolvedValue(null);
    const res = await request(app).put('/api/v1/workflows/wf-missing').send({ name: 'Renamed' });
    expect(res.status).toBe(404);
  });

  it('rejects invalid definitions', async () => {
    vi.mocked(prisma.workflow.findUnique).mockResolvedValue({ id: 'wf-1' } as never);
    const res = await request(app)
      .put('/api/v1/workflows/wf-1')
      .send({
        definition: {
          id: 'wf-1',
          slug: 'x',
          name: 'x',
          version: 1,
          createdAt: '',
          updatedAt: '',
          nodes: [{ id: 'n1', type: 'apiRequest', name: 'API', position: { x: 0, y: 0 }, config: {}, inputs: [], outputs: [] }],
          edges: [],
        },
      });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Invalid workflow');
  });

  it('updates a workflow', async () => {
    vi.mocked(prisma.workflow.findUnique).mockResolvedValue({ id: 'wf-1' } as never);
    vi.mocked(prisma.workflow.update).mockResolvedValue({ id: 'wf-1', name: 'Renamed', version: 2 } as never);
    const res = await request(app).put('/api/v1/workflows/wf-1').send({ name: 'Renamed' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Renamed');
  });
});

describe('DELETE /api/v1/workflows/:id', () => {
  it('deletes and returns 204', async () => {
    vi.mocked(prisma.workflow.delete).mockResolvedValue({ id: 'wf-1' } as never);
    const res = await request(app).delete('/api/v1/workflows/wf-1');
    expect(res.status).toBe(204);
  });
});

describe('GET /api/v1/executions', () => {
  it('lists executions', async () => {
    vi.mocked(prisma.execution.findMany).mockResolvedValue([
      { id: 'ex-1', workflowId: 'wf-1', status: 'completed' },
    ] as never);
    const res = await request(app).get('/api/v1/executions');
    expect(res.status).toBe(200);
    expect(res.body.executions).toHaveLength(1);
  });

  it('filters by status', async () => {
    vi.mocked(prisma.execution.findMany).mockResolvedValue([] as never);
    const res = await request(app).get('/api/v1/executions?status=failed');
    expect(res.status).toBe(200);
    expect(vi.mocked(prisma.execution.findMany).mock.calls[0][0]?.where).toEqual({ status: 'failed' });
  });

  it('returns 404 for unknown executions', async () => {
    vi.mocked(prisma.execution.findUnique).mockResolvedValue(null);
    const res = await request(app).get('/api/v1/executions/ex-missing');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/v1/executions/:id/logs', () => {
  it('returns execution logs', async () => {
    vi.mocked(prisma.execution.findUnique).mockResolvedValue({ id: 'ex-1', logs: { a: 1 } } as never);
    const res = await request(app).get('/api/v1/executions/ex-1/logs');
    expect(res.status).toBe(200);
    expect(res.body.logs).toEqual({ a: 1 });
  });
});

describe('GET /api/v1/marketplace', () => {
  it('lists marketplace items', async () => {
    vi.mocked(prisma.marketplaceItem.findMany).mockResolvedValue([
      { templateId: 't-1', name: 'Lead Scraper' },
    ] as never);
    const res = await request(app).get('/api/v1/marketplace');
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
  });
});

describe('GET /api/v1/marketplace/:templateId', () => {
  it('returns 404 for unknown items', async () => {
    vi.mocked(prisma.marketplaceItem.findUnique).mockResolvedValue(null);
    const res = await request(app).get('/api/v1/marketplace/t-missing');
    expect(res.status).toBe(404);
  });
});

describe('POST /api/v1/marketplace', () => {
  it('requires authentication', async () => {
    const res = await request(app).post('/api/v1/marketplace').send({
      templateId: 't-1',
      name: 'New Item',
      definition: { nodes: [], edges: [] },
    });
    expect(res.status).toBe(401);
  });
});

describe('POST /api/v1/marketplace/:templateId/star', () => {
  it('increments stars', async () => {
    vi.mocked(prisma.marketplaceItem.update).mockResolvedValue({ templateId: 't-1', stars: 3 } as never);
    const res = await request(app).post('/api/v1/marketplace/t-1/star');
    expect(res.status).toBe(200);
    expect(res.body.stars).toBe(3);
  });
});

describe('POST /api/v1/marketplace/:templateId/rate', () => {
  it('rejects ratings outside 1-5', async () => {
    const res = await request(app).post('/api/v1/marketplace/t-1/rate').send({ rating: 9 });
    expect(res.status).toBe(400);
  });

  it('updates the aggregate rating', async () => {
    vi.mocked(prisma.marketplaceItem.findUnique).mockResolvedValue({
      templateId: 't-1',
      rating: 4,
      ratingCount: 4,
    } as never);
    vi.mocked(prisma.marketplaceItem.update).mockResolvedValue({
      templateId: 't-1',
      rating: 4.2,
      ratingCount: 5,
    } as never);
    const res = await request(app).post('/api/v1/marketplace/t-1/rate').send({ rating: 5 });
    expect(res.status).toBe(200);
    expect(res.body.rating).toBe(4.2);
    expect(res.body.ratingCount).toBe(5);
  });
});

describe('POST /api/v1/marketplace/:templateId/download', () => {
  it('increments downloads', async () => {
    vi.mocked(prisma.marketplaceItem.update).mockResolvedValue({ templateId: 't-1', downloads: 42 } as never);
    const res = await request(app).post('/api/v1/marketplace/t-1/download');
    expect(res.status).toBe(200);
    expect(res.body.downloads).toBe(42);
  });
});

describe('GET /api/v1/usage', () => {
  it('returns aggregated usage stats', async () => {
    vi.mocked(prisma.execution.aggregate).mockResolvedValue({ _count: 10 } as never);
    vi.mocked(prisma.usageRecord.aggregate).mockResolvedValue({
      _sum: { tokensUsed: 500, creditsUsed: 12 },
    } as never);
    vi.mocked(prisma.execution.groupBy).mockResolvedValue([
      { status: 'completed', _count: 8 },
      { status: 'failed', _count: 2 },
    ] as never);
    const res = await request(app).get('/api/v1/usage');
    expect(res.status).toBe(200);
    expect(res.body.executions).toBe(10);
    expect(res.body.successful).toBe(8);
    expect(res.body.failed).toBe(2);
    expect(res.body.tokensUsed).toBe(500);
    expect(res.body.creditsUsed).toBe(12);
    expect(res.body.totalTemplates).toBeGreaterThan(0);
  });
});

describe('GET /api/v1/usage/daily', () => {
  it('returns a daily trend', async () => {
    vi.mocked(prisma.execution.groupBy).mockResolvedValue([
      { createdAt: new Date('2026-08-01T10:00:00Z'), _count: 2 },
      { createdAt: new Date('2026-08-02T10:00:00Z'), _count: 3 },
    ] as never);
    const res = await request(app).get('/api/v1/usage/daily');
    expect(res.status).toBe(200);
    expect(res.body.days).toHaveLength(2);
    expect(res.body.days[0]).toEqual({ day: '2026-08-01', count: 2 });
  });
});

describe('POST /api/v1/ai', () => {
  it('generate-workflow requires a request', async () => {
    const res = await request(app).post('/api/v1/ai/generate-workflow').send({});
    expect(res.status).toBe(400);
  });

  it('chat requires a messages array', async () => {
    const res = await request(app).post('/api/v1/ai/chat').send({ messages: [] });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/v1/assistant', () => {
  it('requires a query', async () => {
    const res = await request(app).post('/api/v1/assistant').send({});
    expect(res.status).toBe(400);
  });

  it('falls back to catalog search without a configured provider', async () => {
    const res = await request(app).post('/api/v1/assistant').send({ query: 'blog' });
    expect(res.status).toBe(200);
    expect(typeof res.body.answer).toBe('string');
    expect(Array.isArray(res.body.matches)).toBe(true);
  });
});

describe('404 handler', () => {
  it('returns json 404 for unknown api routes', async () => {
    const res = await request(app).get('/api/v1/not-a-real-route');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Not found');
  });
});
