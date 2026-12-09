import { OpenAI } from 'openai';
import { ConfigService } from '@nestjs/config';
import { Logger, BadRequestException } from '@nestjs/common';
import { ModelConfigService, ResolvedModel } from '../../model-config/model-config.service';

export interface ChatOptions {
  system?: string;
  temperature?: number;
  maxTokens?: number;
  responseFormat?: 'text' | 'json_object';
}

/**
 * Agent 基类
 * 统一封装 OpenAI 客户端构建逻辑：优先读取「AI模型配置」中启用且排序最靠前的
 * 对应类型模型；若未配置，则回退到环境变量（LLM_ 前缀 / EMBEDDING_ 前缀）。
 */
export abstract class BaseAgent {
  protected readonly logger: Logger;
  protected readonly agentType: 'chat' | 'embedding';

  constructor(
    protected readonly configService: ConfigService,
    protected readonly modelConfigService: ModelConfigService,
    agentType: 'chat' | 'embedding',
  ) {
    this.agentType = agentType;
    this.logger = new Logger(this.constructor.name);
  }

  /** 解析要使用的模型：先查配置表，再回退环境变量默认值 */
  protected async resolveModel(): Promise<ResolvedModel> {
    const cfg = await this.modelConfigService.resolveActive(this.agentType);
    if (cfg && cfg.apiKey) {
      return cfg;
    }
    // 回退到环境变量默认模型
    const prefix = this.agentType === 'embedding' ? 'EMBEDDING' : 'LLM';
    return {
      provider: this.configService.get<string>(`${prefix}_BASE_URL`, 'openai'),
      model: this.configService.get<string>(`${prefix}_MODEL`, this.agentType === 'embedding' ? 'text-embedding-3-small' : 'gpt-4o-mini'),
      baseUrl: this.configService.get<string>(`${prefix}_BASE_URL`, 'https://api.openai.com/v1'),
      apiKey: this.configService.get<string>(`${prefix}_API_KEY`, ''),
      extra: {},
    };
  }

  /** 构建 OpenAI 客户端（OpenAI 兼容接口） */
  protected async buildClient(): Promise<{ client: OpenAI; model: string }> {
    const resolved = await this.resolveModel();
    if (!resolved.apiKey) {
      throw new BadRequestException(
        '未配置大模型 API Key：请在「AI模型配置」中启用一个 chat 模型并填写 API Key，' +
          '或在 .env 中设置 LLM_API_KEY / LLM_BASE_URL。',
      );
    }
    const client = new OpenAI({
      apiKey: resolved.apiKey,
      baseURL: resolved.baseUrl,
      // 关键：设置超时，避免大模型接口不可达时请求无限挂起
      timeout: 55_000,
      maxRetries: 0,
    });
    return { client, model: resolved.model };
  }

  /** 通用对话方法 */
  protected async chat(prompt: string, options: ChatOptions = {}): Promise<string> {
    const { client, model } = await this.buildClient();
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];
    if (options.system) {
      messages.push({ role: 'system', content: options.system });
    }
    messages.push({ role: 'user', content: prompt });

    try {
      const completion = await client.chat.completions.create({
        model,
        messages,
        temperature: options.temperature ?? 0.3,
        max_tokens: options.maxTokens ?? 2000,
        response_format:
          options.responseFormat === 'json_object'
            ? { type: 'json_object' }
            : { type: 'text' },
      });

      return completion.choices[0]?.message?.content?.trim() || '';
    } catch (err: any) {
      const status = err?.status ?? err?.response?.status;
      const msg = err?.message || String(err);
      this.logger.error(`大模型调用失败: ${msg}`);
      throw new BadRequestException(
        status
          ? `大模型调用失败 (HTTP ${status}): ${msg}`
          : `大模型调用失败: ${msg}`,
      );
    }
  }

  /** Agent 名称（用于日志与编排追踪） */
  abstract readonly name: string;
}
