import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseAgent } from './base.agent';
import { ModelConfigService } from '../../model-config/model-config.service';

/**
 * 案情要素抽取 Agent
 * 职责：从自由文本案情描述中提取结构化要素（当事人、诉求、事实、证据等）
 */
@Injectable()
export class FactsExtractorAgent extends BaseAgent {
  readonly name = 'FactsExtractor';

  constructor(
    configService: ConfigService,
    modelConfigService: ModelConfigService,
  ) {
    super(configService, modelConfigService, 'chat');
  }

  async extract(description: string): Promise<Record<string, any>> {
    const system = `你是一名资深法律助手。请从用户提供的案情描述中提取结构化要素，
以 JSON 格式返回，包含但不限于：当事人信息(parties)、案件类型(caseType)、
核心诉求(claims)、关键事实(facts)、已有证据(evidence)、争议焦点(disputeFocus)、时效(statusOfLimitations)。
只返回 JSON，不要额外解释。`;

    const raw = await this.chat(
      `案情描述如下：\n${description}`,
      { system, temperature: 0.2, responseFormat: 'json_object' },
    );

    try {
      return JSON.parse(raw);
    } catch {
      this.logger.warn('案情抽取结果非标准 JSON，原样返回');
      return { raw };
    }
  }
}
