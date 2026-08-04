import { createApp } from './app.js';
import { config } from './config/index.js';
import { logger } from './lib/logger.js';

const app = createApp();

app.listen(config.port, () => {
  logger.info(`FlowEngine AI API listening on http://localhost:${config.port}`);
  logger.info(`Health check: http://localhost:${config.port}/healthz`);
  logger.info(`Meta:         http://localhost:${config.port}/api/v1/meta`);
});

// Graceful shutdown
async function shutdown(signal: string) {
  logger.info(`Received ${signal}, shutting down...`);
  process.exit(0);
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
