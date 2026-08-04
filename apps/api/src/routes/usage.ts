import { Router } from 'express';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { countTemplates } from '@flowengine/core';

export const usageRouter: Router = Router();

/** GET /api/v1/usage — aggregated usage stats */
usageRouter.get('/', async (_req: Request, res: Response) => {
  const [executionAgg, tokenAgg, byStatus] = await Promise.all([
    prisma.execution.aggregate({ _count: true }),
    prisma.usageRecord.aggregate({ _sum: { tokensUsed: true, creditsUsed: true } }),
    prisma.execution.groupBy({ by: ['status'], _count: true }),
  ]);

  const stats = {
    executions: executionAgg._count,
    successful: byStatus.find((s: { status: string }) => s.status === 'completed')?._count ?? 0,
    failed: byStatus.find((s: { status: string }) => s.status === 'failed')?._count ?? 0,
    running: byStatus.find((s: { status: string }) => s.status === 'running')?._count ?? 0,
    tokensUsed: tokenAgg._sum.tokensUsed ?? 0,
    creditsUsed: tokenAgg._sum.creditsUsed ?? 0,
    totalTemplates: countTemplates(),
  };
  res.json(stats);
});

/** GET /api/v1/usage/daily — daily trend for charts */
usageRouter.get('/daily', async (_req: Request, res: Response) => {
  const records = await prisma.execution.groupBy({
    by: ['createdAt'],
    _count: true,
    orderBy: { createdAt: 'desc' },
    take: 30,
  });
  const daily = records
    .map((r: { createdAt: Date; _count: number }) => ({ day: r.createdAt.toISOString().slice(0, 10), count: r._count }))
    .reduce<Record<string, number>>((acc, r) => {
      acc[r.day] = (acc[r.day] ?? 0) + r.count;
      return acc;
    }, {});
  res.json({
    days: Object.entries(daily)
      .map(([day, count]) => ({ day, count }))
      .sort((a, b) => a.day.localeCompare(b.day)),
  });
});
