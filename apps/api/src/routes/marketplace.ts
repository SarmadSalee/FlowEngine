import { Router } from 'express';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { config } from '../config/index.js';
import { logger } from '../lib/logger.js';
import { routeParam } from '../lib/http.js';

export const marketplaceRouter: Router = Router();

/** GET /api/v1/marketplace — list published items */
marketplaceRouter.get('/', async (req: Request, res: Response) => {
  const { category, sort = 'trending', limit } = req.query as Record<string, string>;
  const items = await prisma.marketplaceItem.findMany({
    where: category ? { category } : undefined,
    include: { author: { select: { id: true, name: true, email: true } } },
    orderBy:
      sort === 'newest'
        ? { createdAt: 'desc' }
        : sort === 'downloads'
          ? { downloads: 'desc' }
          : { stars: 'desc' },
    take: Number(limit ?? 50),
  });
  res.json({ items, count: items.length });
});

/** GET /api/v1/marketplace/:templateId */
marketplaceRouter.get('/:templateId', async (req: Request, res: Response) => {
  const item = await prisma.marketplaceItem.findUnique({
    where: { templateId: routeParam(req, 'templateId') },
    include: { author: { select: { id: true, name: true } } },
  });
  if (!item) {
    res.status(404).json({ error: 'Marketplace item not found' });
    return;
  }
  res.json(item);
});

/** POST /api/v1/marketplace — publish a community template */
marketplaceRouter.post('/', async (req: Request, res: Response) => {
  const userId = (req as Request & { auth?: { user?: { id: string } } }).auth?.user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const { templateId, name, description, definition, category } = req.body ?? {};
  if (!templateId || !name || !definition) {
    res.status(400).json({ error: 'templateId, name, and definition are required' });
    return;
  }

  const item = await prisma.marketplaceItem.create({
    data: {
      templateId,
      name,
      description,
      category,
      authorId: userId,
      definition: definition as object,
    },
  });
  res.status(201).json(item);
});

/** POST /api/v1/marketplace/:templateId/star */
marketplaceRouter.post('/:templateId/star', async (req: Request, res: Response) => {
  const item = await prisma.marketplaceItem.update({
    where: { templateId: routeParam(req, 'templateId') },
    data: { stars: { increment: 1 } },
  });
  res.json({ stars: item.stars });
});

/** POST /api/v1/marketplace/:templateId/rate — submit a 1-5 rating */
marketplaceRouter.post('/:templateId/rate', async (req: Request, res: Response) => {
  const rating = Number((req.body ?? {}).rating);
  if (Number.isNaN(rating) || rating < 1 || rating > 5) {
    res.status(400).json({ error: 'Rating must be between 1 and 5' });
    return;
  }
  const item = await prisma.marketplaceItem.findUnique({ where: { templateId: routeParam(req, 'templateId') } });
  if (!item) {
    res.status(404).json({ error: 'Marketplace item not found' });
    return;
  }
  const newRating = (item.rating * item.ratingCount + rating) / (item.ratingCount + 1);
  const updated = await prisma.marketplaceItem.update({
    where: { templateId: routeParam(req, 'templateId') },
    data: { rating: Math.round(newRating * 10) / 10, ratingCount: { increment: 1 } },
  });
  res.json({ rating: updated.rating, ratingCount: updated.ratingCount });
});

/** GET /api/v1/marketplace/:templateId/downloads — bump download count */
marketplaceRouter.post('/:templateId/download', async (req: Request, res: Response) => {
  const item = await prisma.marketplaceItem.update({
    where: { templateId: routeParam(req, 'templateId') },
    data: { downloads: { increment: 1 } },
  });
  res.json({ downloads: item.downloads });
});

export { config };
