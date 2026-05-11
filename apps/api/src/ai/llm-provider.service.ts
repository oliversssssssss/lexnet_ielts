import { Injectable, Logger } from '@nestjs/common';

export type LlmChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

export type LlmCompleteInput = {
  messages: LlmChatMessage[];
  responseFormat?: { type: 'json_object' };
  maxTokens?: number;
  temperature?: number;
};

@Injectable()
export class LlmProviderService {
  private readonly logger = new Logger(LlmProviderService.name);
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly configured: boolean;

  constructor() {
    this.baseUrl = (process.env.LLM_BASE_URL ?? '').replace(/\/+$/, '');
    this.apiKey = process.env.LLM_API_KEY ?? '';
    this.model = process.env.LLM_MODEL ?? 'deepseek-chat';
    this.configured = Boolean(this.baseUrl && this.apiKey);

    if (this.configured) {
      this.logger.log(`LLM provider configured: ${this.baseUrl} model=${this.model}`);
    } else {
      this.logger.warn('LLM provider not configured — AI features will degrade gracefully');
    }
  }

  isConfigured(): boolean {
    return this.configured;
  }

  async complete(input: LlmCompleteInput): Promise<string> {
    if (!this.configured) {
      throw new Error('LLM provider not configured. Set LLM_BASE_URL and LLM_API_KEY in .env');
    }

    const url = `${this.baseUrl}/chat/completions`;

    const body: Record<string, unknown> = {
      model: this.model,
      messages: input.messages,
      max_tokens: input.maxTokens ?? 2048,
      temperature: input.temperature ?? 0.3
    };

    if (input.responseFormat) {
      body.response_format = input.responseFormat;
    }

    this.logger.log(`Calling LLM: ${url} model=${this.model}`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`LLM API error ${response.status}: ${errorText.slice(0, 500)}`);
    }

    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
    };

    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('LLM returned empty response');
    }

    return content;
  }
}
