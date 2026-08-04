import express from 'express';
import type { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import { httpLogger } from './lib/logger.js';
import { authRouter } from './routes/auth.js';
import { templateRouter } from './routes/templates.js';
import { workflowRouter } from './routes/workflows.js';
import { executionRouter } from './routes/executions.js';
import { marketplaceRouter } from './routes/marketplace.js';
import { aiRouter } from './routes/ai.js';
import { assistantRouter } from './routes/assistant.js';
import { usageRouter } from './routes/usage.js';
import { healthRouter } from './routes/health.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigins,
      credentials: true,
    }),
  );
  app.use(httpLogger);
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Public / health (root + versioned meta)
  app.use(healthRouter);
  app.use('/api/v1', healthRouter);
  // Auth (Better Auth)
  app.use('/api/auth', authRouter);

  // Versioned API routes
  app.use('/api/v1/templates', templateRouter);
  app.use('/api/v1/workflows', workflowRouter);
  app.use('/api/v1/executions', executionRouter);
  app.use('/api/v1/marketplace', marketplaceRouter);
  app.use('/api/v1/ai', aiRouter);
  app.use('/api/v1/assistant', assistantRouter);
  app.use('/api/v1/usage', usageRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
