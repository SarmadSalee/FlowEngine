import { Router } from 'express';
import type { Request, Response } from 'express';
import { resolveProvider, templates, type AiProviderName } from '@flowengine/core';
import { config } from '../config/index.js';
import { logger } from '../lib/logger.js';

export const assistantRouter: Router = Router();

const SYSTEM_PROMPT = `You are the FlowEngine AI assistant. You help users understand and use FlowEngine AI, an
open-source collection of AI automation templates.

You can answer questions about:
- Specific templates (search the template catalog below)
- How to build automations with the visual builder
- Which AI providers to use (OpenAI, Anthropic, Gemini, DeepSeek, OpenRouter)
- Architecture, plugins, MCP, and deployment
- Best practices for AI automation

Always be concise, practical, and reference concrete template names when relevant.

AVAILABLE TEMPLATES:
${templates
  .map(
    (t) =>
      `- ${t.name} (${t.category}) — ${t.description} — APIs: ${t.requiredApis.join(', ')} — model: ${t.requiredModel}`,
  )
  .join('\n')}`;

/**
 * POST /api/v1/assistant
 * Natural-language search across everything: templates, docs, workflows.
 */
assistantRouter.post('/', async (req: Request, res: Response) => {
  const { query, messages } = req.body ?? {};
  const userQuery = (query ?? '').toString();
  if (!userQuery && !Array.isArray(messages)) {
    res.status(400).json({ error: 'A query is required' });
    return;
  }

  const providerName: AiProviderName | undefined =
    (config.ai.openai && 'openai') ||
    (config.ai.anthropic && 'anthropic') ||
    (config.ai.google && 'google') ||
    (config.ai.deepseek && 'deepseek') ||
    (config.ai.openrouter && 'openrouter') ||
    undefined;

  if (!providerName) {
    // Graceful offline fallback: keyword search over the catalog.
    const matches = templates.filter((t) =>
      [t.name, t.description, t.category, ...(t.tags ?? [])].join(' ').toLowerCase().includes(userQuery.toLowerCase()),
    );
    res.json({
      answer: matches.length
        ? `Found ${matches.length} matching templates: ${matches.map((m) => m.name).join(', ')}.`
        : 'No templates found. Try describing your automation goal, e.g. "auto reply to customer emails and save leads into HubSpot".',
      matches: matches.map((m) => ({ slug: m.slug, name: m.name })),
    });
    return;
  }

  try {
    const ai = resolveProvider({ type: providerName, apiKey: config.ai[providerName] });
    const result = await ai.complete({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...(Array.isArray(messages) ? messages : [{ role: 'user' as const, content: userQuery }]),
      ],
      temperature: 0.3,
    });
    res.json({ answer: result.text });
  } catch (err) {
    logger.error({ err }, 'Assistant failed');
    res.status(500).json({ error: (err as Error).message });
  }
});

export { config };
