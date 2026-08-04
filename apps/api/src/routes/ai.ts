import { Router } from 'express';
import type { Request, Response } from 'express';
import { generateWorkflowFromPrompt, resolveProvider } from '@flowengine/core';
import { config } from '../config/index.js';
import { logger } from '../lib/logger.js';

export const aiRouter: Router = Router();

function pickProvider(preferred?: string) {
  const key =
    preferred && preferred !== 'auto'
      ? (preferred as keyof typeof config.ai)
      : config.ai.openai
        ? 'openai'
        : config.ai.anthropic
          ? 'anthropic'
          : config.ai.google
            ? 'google'
            : config.ai.deepseek
              ? 'deepseek'
              : config.ai.openrouter
                ? 'openrouter'
                : null;

  if (!key) {
    throw new Error('No AI provider configured. Set OPENAI_API_KEY, ANTHROPIC_API_KEY, etc.');
  }
  return resolveProvider({
    type: key,
    apiKey: config.ai[key],
    ...(key === 'openai' ? { model: 'gpt-4o' } : {}),
  });
}

/**
 * POST /api/v1/ai/generate-workflow
 * Natural language → workflow definition.
 */
aiRouter.post('/generate-workflow', async (req: Request, res: Response) => {
  const { request, provider } = (req.body ?? {}) as { request?: string; provider?: string };
  if (!request) {
    res.status(400).json({ error: 'A natural-language request is required' });
    return;
  }

  try {
    const ai = pickProvider(provider);
    const result = await generateWorkflowFromPrompt({ request, provider: ai });
    res.json(result);
  } catch (err) {
    logger.error({ err }, 'Workflow generation failed');
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * POST /api/v1/ai/chat — generic chat completion through the configured provider.
 */
aiRouter.post('/chat', async (req: Request, res: Response) => {
  const { messages, provider } = req.body ?? {};
  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'messages array is required' });
    return;
  }
  try {
    const ai = pickProvider(provider);
    const result = await ai.complete({ messages });
    res.json(result);
  } catch (err) {
    logger.error({ err }, 'Chat completion failed');
    res.status(500).json({ error: (err as Error).message });
  }
});

export { config };
