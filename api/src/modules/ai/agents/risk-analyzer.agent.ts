import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseAgent } from './base.agent';
import { ModelConfigService } from '../../model-config/model-config.service';

export interface RiskReport {
  score: number; // 风险评分 0-100，越高风险越大
  level: 'low' | 'medium' | 'high';
  risks: string[];
  suggestions: string[];
}

/**
 * 风险分析 Agent
 * 职责：对案情要素与拟生成文书进行风险研判，给出风险评分与改进建议
 */
@Injectable()
export class RiskAnalyzerAgent extends BaseAgent {
  readonly name = 'RiskAnalyzer';

  constructor(
    configService: ConfigService,
    modelConfigService: ModelConfigService,
  ) {
    super(configService, modelConfigService, 'chat');
  }

  async analyze(facts: Record<string, any>, document?: string): Promise<RiskReport> {
    const system = `你是一名法律风险审查专家。请评估以下案情${document ? '及拟生成文书' : ''}的潜在风险，
以 JSON 返回：{ "score": 0-100, "level": "low|medium|high", "risks": string[], "suggestions": string[] }。
score 越高代表风险越大。只返回 JSON。`;

    const context = document
      ? `案情要素：\n${JSON.stringify(facts, null, 2)}\n\n文书正文：\n${document}`
      : `案情要素：\n${JSON.stringify(facts, null, 2)}`;

    const raw = await this.chat(context, {
      system,
      temperature: 0.2,
      responseFormat: 'json_object',
    });

    try {
      return JSON.parse(raw) as RiskReport;
    } catch {
      this.logger.warn('风险分析结果非标准 JSON，返回默认报告');
      return { score: 50, level: 'medium', risks: [raw], suggestions: [] };
    }
  }
}
