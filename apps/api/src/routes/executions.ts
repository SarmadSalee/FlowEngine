import { Router } from 'express';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { logger } from '../lib/logger.js';
import { routeParam } from '../lib/http.js';

export const executionRouter: Router = Router();

/** GET /api/v1/executions — list recent executions */
executionRouter.get('/', async (req: Request, res: Response) => {
  const { workflowId, status, limit } = req.query as Record<string, string>;
  const executions = await prisma.execution.findMany({
    where: {
      ...(workflowId && { workflowId }),
      ...(status && { status }),
    },
    orderBy: { createdAt: 'desc' },
    take: Number(limit ?? 50),
  });
  res.json({ executions });
});

/** GET /api/v1/executions/:id */
executionRouter.get('/:id', async (req: Request, res: Response) => {
  const execution = await prisma.execution.findUnique({ where: { id: routeParam(req, 'id') } });
  if (!execution) {
    res.status(404).json({ error: 'Execution not found' });
    return;
  }
  res.json(execution);
});

/** GET /api/v1/executions/:id/logs */
executionRouter.get('/:id/logs', async (req: Request, res: Response) => {
  const execution = await prisma.execution.findUnique({ where: { id: routeParam(req, 'id') } });
  if (!execution) {
    res.status(404).json({ error: 'Execution not found' });
    return;
  }
  res.json({ logs: execution.logs });
});

export { logger };
