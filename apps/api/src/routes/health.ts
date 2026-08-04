import { Router } from 'express';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { countTemplates } from '@flowengine/core';

export const healthRouter: Router = Router();

/** GET /healthz — liveness */
healthRouter.get('/healthz', (_req: Request, res: Response) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

/** GET /readyz — readiness (checks DB) */
healthRouter.get('/readyz', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ready', database: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'not-ready', database: 'disconnected', error: (error as Error).message });
  }
});

/** GET /api/v1/meta — platform stats */
healthRouter.get('/meta', async (_req: Request, res: Response) => {
  const [templateCount, executionCount] = await Promise.all([
    Promise.resolve(countTemplates()),
    prisma.execution.count().catch(() => 0),
  ]);
  res.json({
    name: 'FlowEngine AI',
    version: '0.1.0',
    templates: templateCount,
    executions: executionCount,
    status: 'ok',
  });
});
