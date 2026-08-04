import { Router } from 'express';
import type { Request, Response } from 'express';
import {
  getPopularTemplates,
  getTemplateBySlug,
  getTrendingTemplates,
  getNewestTemplates,
  getCategoryCounts,
  searchTemplates,
  templates,
} from '@flowengine/core';
import { createEngine } from '@flowengine/core';
import { resolveProvider } from '@flowengine/core';
import { config } from '../config/index.js';
import { logger } from '../lib/logger.js';
import { prisma } from '../lib/prisma.js';
import { routeParam, jsonValue } from '../lib/http.js';

export const templateRouter: Router = Router();

/** GET /api/v1/templates — list with optional filters */
templateRouter.get('/', (req: Request, res: Response) => {
  const { category, industry, query, sort, limit } = req.query as Record<string, string>;

  let result = [...templates];

  if (category) result = result.filter((t) => t.category === category);
  if (industry) result = result.filter((t) => t.industry === industry);
  if (query) result = searchTemplates(query);

  switch (sort) {
    case 'popular':
      result.sort((a, b) => b.downloads - a.downloads);
      break;
    case 'trending':
      result.sort((a, b) => b.stars - a.stars);
      break;
    case 'newest':
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
  }

  if (limit) result = result.slice(0, Number(limit));
  res.json({ templates: result, count: result.length });
});

/** GET /api/v1/templates/popular */
templateRouter.get('/popular', (_req, res) => {
  res.json({ templates: getPopularTemplates(10), count: 10 });
});

/** GET /api/v1/templates/trending */
templateRouter.get('/trending', (_req, res) => {
  res.json({ templates: getTrendingTemplates(10), count: 10 });
});

/** GET /api/v1/templates/newest */
templateRouter.get('/newest', (_req, res) => {
  res.json({ templates: getNewestTemplates(10), count: 10 });
});

/** GET /api/v1/templates/categories — counts per category */
templateRouter.get('/categories', (_req, res) => {
  res.json({ categories: getCategoryCounts() });
});

/** GET /api/v1/templates/:slug */
templateRouter.get('/:slug', (req: Request, res: Response) => {
  const template = getTemplateBySlug(routeParam(req, 'slug'));
  if (!template) {
    res.status(404).json({ error: 'Template not found' });
    return;
  }
  res.json(template);
});

/** POST /api/v1/templates/:slug/run — execute a template workflow */
templateRouter.post('/:slug/run', async (req: Request, res: Response) => {
  const template = getTemplateBySlug(routeParam(req, 'slug'));
  if (!template) {
    res.status(404).json({ error: 'Template not found' });
    return;
  }

  const payload = (req.body?.payload ?? req.body ?? {}) as Record<string, unknown>;

  // Validate required inputs
  const missing = template.inputs
    .filter((i) => i.required && payload[i.key] === undefined)
    .map((i) => i.key);

  if (missing.length > 0) {
    res.status(400).json({ error: `Missing required inputs: ${missing.join(', ')}` });
    return;
  }

  const engine = createEngine({
    env: {
      OPENAI_API_KEY: config.ai.openai,
      ANTHROPIC_API_KEY: config.ai.anthropic,
      GOOGLE_API_KEY: config.ai.google,
      DEEPSEEK_API_KEY: config.ai.deepseek,
      OPENROUTER_API_KEY: config.ai.openrouter,
    },
    retry: {
      maxAttempts: template.retryStrategy.maxAttempts,
      initialDelayMs: template.retryStrategy.initialDelayMs,
      maxDelayMs: template.retryStrategy.maxDelayMs,
    },
  });

  const started = Date.now();
  try {
    const result = await engine.execute(template.workflow, payload);
    const durationMs = Date.now() - started;

    // Record execution for history/usage
    await prisma.execution
      .create({
        data: {
          workflowId: template.workflow.id,
          status: result.status,
          input: jsonValue(result.input),
          output: jsonValue(result.output),
          nodeResults: result.nodeResults as object,
          logs: result.logs as object,
          error: result.error,
          durationMs: result.durationMs ?? durationMs,
          finishedAt: result.finishedAt ? new Date(result.finishedAt) : undefined,
        },
      })
      .catch((err) => logger.warn({ err }, 'Failed to persist execution'));

    // Bump marketplace download counter
    await prisma.marketplaceItem
      .updateMany({
        where: { templateId: template.id },
        data: { downloads: { increment: 1 } },
      })
      .catch(() => undefined);

    res.status(result.status === 'failed' ? 500 : 200).json(result);
  } catch (err) {
    logger.error({ err }, 'Template execution failed');
    res.status(500).json({ error: (err as Error).message });
  }
});

/** POST /api/v1/templates/:slug/webhook — trigger a webhook-based template */
templateRouter.post('/:slug/webhook', async (req: Request, res: Response) => {
  const template = getTemplateBySlug(routeParam(req, 'slug'));
  if (!template) {
    res.status(404).json({ error: 'Template not found' });
    return;
  }
  if (!template.webhookSupport) {
    res.status(400).json({ error: 'This template does not support webhooks' });
    return;
  }
  // Re-dispatch through the run handler with the webhook body as payload
  const engine = createEngine({ env: { ...config.ai }, retry: { maxAttempts: 2, initialDelayMs: 500, maxDelayMs: 5000 } });
  const result = await engine.execute(template.workflow, (req.body ?? {}) as Record<string, unknown>);
  res.status(result.status === 'failed' ? 500 : 200).json(result);
});

/** POST /api/v1/templates/:slug/favorite — toggle a favorite */
templateRouter.post('/:slug/favorite', async (req: Request, res: Response) => {
  const template = getTemplateBySlug(routeParam(req, 'slug'));
  if (!template) {
    res.status(404).json({ error: 'Template not found' });
    return;
  }
  const userId = (req as Request & { auth?: { user?: { id: string } } }).auth?.user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const existing = await prisma.favorite.findUnique({
    where: { userId_templateId: { userId, templateId: template.id } },
  });
  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    res.json({ favorited: false });
  } else {
    await prisma.favorite.create({ data: { userId, templateId: template.id } });
    res.json({ favorited: true });
  }
});

export { resolveProvider };
