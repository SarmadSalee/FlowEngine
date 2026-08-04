/**
 * flowengine AI — AI provider abstraction.
 *
 * Supports OpenAI, Anthropic (Claude), Google (Gemini), DeepSeek, and
 * OpenRouter through a single `AiProvider` interface. Providers are
 * registered by name and can be resolved at runtime, including from
 * template configuration.
 */

import type { AiCompletionRequest, AiCompletionResult, AiProviderConfig } from '../types/index.js';

export interface AiProvider {
  readonly name: string;
  readonly defaultModel: string;
  complete(request: AiCompletionRequest): Promise<AiCompletionResult>;
}

export class OpenAIProvider implements AiProvider {
  readonly name: string = 'openai';
  readonly defaultModel: string = 'gpt-4o';

  constructor(private readonly config: AiProviderConfig) {}

  async complete(request: AiCompletionRequest): Promise<AiCompletionResult> {
    const baseUrl = this.config.baseUrl ?? 'https://api.openai.com/v1';
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model ?? request.json ? 'gpt-4o' : 'gpt-4o-mini',
        messages: request.messages,
        temperature: request.temperature ?? 0.7,
        max_tokens: request.maxTokens ?? 2048,
        response_format: request.json ? { type: 'json_object' } : undefined,
      }),
    });
    if (!response.ok) {
      throw new Error(`OpenAI error ${response.status}: ${await response.text()}`);
    }
    const data = await response.json();
    return {
      text: data.choices[0]?.message?.content ?? '',
      model: data.model,
      usage: {
        inputTokens: data.usage?.prompt_tokens ?? 0,
        outputTokens: data.usage?.completion_tokens ?? 0,
        totalTokens: data.usage?.total_tokens ?? 0,
      },
    };
  }
}

export class AnthropicProvider implements AiProvider {
  readonly name: string = 'anthropic';
  readonly defaultModel: string = 'claude-3-5-sonnet-20241022';

  constructor(private readonly config: AiProviderConfig) {}

  async complete(request: AiCompletionRequest): Promise<AiCompletionResult> {
    const baseUrl = this.config.baseUrl ?? 'https://api.anthropic.com/v1';
    const system = request.messages.find((m) => m.role === 'system')?.content;
    const messages = request.messages.filter((m) => m.role !== 'system');
    const response = await fetch(`${baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.config.apiKey!,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.config.model ?? this.defaultModel,
        messages,
        system,
        temperature: request.temperature ?? 0.7,
        max_tokens: request.maxTokens ?? 2048,
      }),
    });
    if (!response.ok) {
      throw new Error(`Anthropic error ${response.status}: ${await response.text()}`);
    }
    const data = await response.json();
    return {
      text: data.content?.[0]?.text ?? '',
      model: data.model,
      usage: {
        inputTokens: data.usage?.input_tokens ?? 0,
        outputTokens: data.usage?.output_tokens ?? 0,
        totalTokens: (data.usage?.input_tokens ?? 0) + (data.usage?.output_tokens ?? 0),
      },
    };
  }
}

export class GoogleProvider implements AiProvider {
  readonly name: string = 'google';
  readonly defaultModel: string = 'gemini-1.5-pro';

  constructor(private readonly config: AiProviderConfig) {}

  async complete(request: AiCompletionRequest): Promise<AiCompletionResult> {
    const baseUrl =
      this.config.baseUrl ?? `https://generativelanguage.googleapis.com/v1beta/models/${this.defaultModel}`;
    const response = await fetch(`${baseUrl}:generateContent?key=${this.config.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: request.messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          temperature: request.temperature ?? 0.7,
          maxOutputTokens: request.maxTokens ?? 2048,
          responseMimeType: request.json ? 'application/json' : undefined,
        },
      }),
    });
    if (!response.ok) {
      throw new Error(`Google error ${response.status}: ${await response.text()}`);
    }
    const data = await response.json();
    return {
      text: data.candidates?.[0]?.content?.parts?.[0]?.text ?? '',
      model: this.defaultModel,
      usage: {
        inputTokens: data.usageMetadata?.promptTokenCount ?? 0,
        outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
        totalTokens: data.usageMetadata?.totalTokenCount ?? 0,
      },
    };
  }
}

export class DeepSeekProvider extends OpenAIProvider {
  override readonly name = 'deepseek';
  override readonly defaultModel = 'deepseek-chat';

  constructor(config: AiProviderConfig) {
    super({ ...config, baseUrl: config.baseUrl ?? 'https://api.deepseek.com/v1' });
  }
}

export class OpenRouterProvider implements AiProvider {
  readonly name: string = 'openrouter';
  readonly defaultModel: string = 'openai/gpt-4o';

  constructor(private readonly config: AiProviderConfig) {}

  async complete(request: AiCompletionRequest): Promise<AiCompletionResult> {
    const baseUrl = this.config.baseUrl ?? 'https://openrouter.ai/api/v1';
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
        'HTTP-Referer': 'https://flowengine.dev',
        'X-Title': 'flowengine AI',
      },
      body: JSON.stringify({
        model: this.config.model ?? this.defaultModel,
        messages: request.messages,
        temperature: request.temperature ?? 0.7,
        max_tokens: request.maxTokens ?? 2048,
      }),
    });
    if (!response.ok) {
      throw new Error(`OpenRouter error ${response.status}: ${await response.text()}`);
    }
    const data = await response.json();
    return {
      text: data.choices?.[0]?.message?.content ?? '',
      model: data.model,
      usage: {
        inputTokens: data.usage?.prompt_tokens ?? 0,
        outputTokens: data.usage?.completion_tokens ?? 0,
        totalTokens: data.usage?.total_tokens ?? 0,
      },
    };
  }
}

export type AiProviderName = 'openai' | 'anthropic' | 'google' | 'deepseek' | 'openrouter';

const PROVIDER_FACTORIES: Record<
  AiProviderName,
  (config: AiProviderConfig) => AiProvider
> = {
  openai: (c) => new OpenAIProvider(c),
  anthropic: (c) => new AnthropicProvider(c),
  google: (c) => new GoogleProvider(c),
  deepseek: (c) => new DeepSeekProvider(c),
  openrouter: (c) => new OpenRouterProvider(c),
};

/**
 * Resolves an AI provider by name. Throws if the provider is unknown or
 * missing an API key.
 */
export function resolveProvider(config: AiProviderConfig): AiProvider {
  const factory = PROVIDER_FACTORIES[config.type as AiProviderName];
  if (!factory) {
    throw new Error(`Unknown AI provider: ${config.type}`);
  }
  if (!config.apiKey) {
    throw new Error(`Missing API key for provider: ${config.type}`);
  }
  return factory(config);
}

/** Convenience: create an OpenAI provider. */
export function openai(apiKey: string, opts?: Partial<AiProviderConfig>): AiProvider {
  return new OpenAIProvider({ type: 'openai', apiKey, ...opts });
}
