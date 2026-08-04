import { Router } from 'express';
import type { Request, Response } from 'express';
import { createEngine, validateWorkflow, type Workflow, type ExecutionResult, type WorkflowNode, type NodeExecuteContext } from '@flowengine/core';
import { prisma } from '../lib/prisma.js';
import { logger } from '../lib/logger.js';
import { config } from '../config/index.js';
import { routeParam, jsonValue } from '../lib/http.js';

export const workflowRouter: Router = Router();

/** GET /api/v1/workflows — list workflows */
workflowRouter.get('/', async (_req: Request, res: Response) => {
  const workflows = await prisma.workflow.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 100,
  });
  res.json({ workflows });
});

/** POST /api/v1/workflows — create a workflow */
workflowRouter.post('/', async (req: Request, res: Response) => {
  const { name, description, definition, triggerType, cron } = req.body ?? {};

  if (!name) {
    res.status(400).json({ error: 'Workflow name is required' });
    return;
  }

  const workflow = await prisma.workflow.create({
    data: {
      slug: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
      name,
      description,
      definition: definition ?? { nodes: [], edges: [] },
      triggerType: triggerType ?? 'manual',
      cron,
    },
  });
  res.status(201).json(workflow);
});

/** GET /api/v1/workflows/:id */
workflowRouter.get('/:id', async (req: Request, res: Response) => {
  const workflow = await prisma.workflow.findUnique({ where: { id: routeParam(req, 'id') } });
  if (!workflow) {
    res.status(404).json({ error: 'Workflow not found' });
    return;
  }
  res.json(workflow);
});

/** PUT /api/v1/workflows/:id — update definition */
workflowRouter.put('/:id', async (req: Request, res: Response) => {
  const { name, description, definition, active, triggerType, cron } = req.body ?? {};
  const existing = await prisma.workflow.findUnique({ where: { id: routeParam(req, 'id') } });
  if (!existing) {
    res.status(404).json({ error: 'Workflow not found' });
    return;
  }

  if (definition) {
    const issues = validateWorkflow(definition as Workflow);
    const errors = issues.filter((i) => i.severity === 'error');
    if (errors.length > 0) {
      res.status(400).json({ error: 'Invalid workflow', issues: errors });
      return;
    }
  }

  const workflow = await prisma.workflow.update({
    where: { id: routeParam(req, 'id') },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(definition !== undefined && { definition: definition as object }),
      ...(active !== undefined && { active }),
      ...(triggerType !== undefined && { triggerType }),
      ...(cron !== undefined && { cron }),
      version: { increment: 1 },
    },
  });
  res.json(workflow);
});

/** DELETE /api/v1/workflows/:id */
workflowRouter.delete('/:id', async (req: Request, res: Response) => {
  await prisma.workflow.delete({ where: { id: routeParam(req, 'id') } }).catch(() => undefined);
  res.status(204).send();
});

/** POST /api/v1/workflows/:id/run — execute a workflow */
workflowRouter.post('/:id/run', async (req: Request, res: Response) => {
  const workflow = await prisma.workflow.findUnique({ where: { id: routeParam(req, 'id') } });
  if (!workflow) {
    res.status(404).json({ error: 'Workflow not found' });
    return;
  }

  const definition = workflow.definition as unknown as Workflow;
  const payload = (req.body?.payload ?? req.body ?? {}) as Record<string, unknown>;

  const engine = createEngine({
    env: { ...config.ai },
    providers: {
      database: async (node: WorkflowNode, ctx: NodeExecuteContext) => node.config,
    },
    retry: { maxAttempts: 3, initialDelayMs: 500, maxDelayMs: 10000 },
  });

  const started = Date.now();
  const result: ExecutionResult = await engine.execute(definition, payload);
  result.durationMs = Date.now() - started;

  await prisma.execution.create({
    data: {
      workflowId: workflow.id,
      status: result.status,
      input: jsonValue(result.input),
      output: jsonValue(result.output),
      nodeResults: result.nodeResults as object,
      logs: result.logs as object,
      error: result.error,
      durationMs: result.durationMs,
      finishedAt: result.finishedAt ? new Date(result.finishedAt) : undefined,
    },
  }).catch((err) => logger.warn({ err }, 'Failed to persist execution'));

  res.status(result.status === 'failed' ? 500 : 200).json(result);
});

export type { Request, Response };
