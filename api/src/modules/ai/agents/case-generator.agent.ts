import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseAgent } from './base.agent';
import { ModelConfigService } from '../../model-config/model-config.service';

export interface CaseGenerateInput {
  description: string;
}

export interface GeneratedCase {
  title: string;
  caseNumber: string;
  court: string;
  disputeType: string;
  summary: string;
  judgment: string;
  citedLaws?: string[];
  judgmentDate?: string;
  source?: string;
}

/**
 * 案例生成 Agent
 * 职责：根据用户提供的关键词或案情描述，生成一份结构化的裁判案例
 */
@Injectable()
export class CaseGeneratorAgent extends BaseAgent {
  readonly name = 'CaseGenerator';

  constructor(
    configService: ConfigService,
    modelConfigService: ModelConfigService,
  ) {
    super(configService, modelConfigService, 'chat');
  }

  async generate(input: CaseGenerateInput): Promise<GeneratedCase> {
    const system = `你是一名中国法律案例编撰专家。请根据用户给出的关键词或案情描述，
生成一份结构化的中文裁判案例。要求内容真实可信、法律适用准确、案号格式符合中国法院规范。
只返回 JSON，不要任何额外说明。JSON 字段如下：
{
  "title": "案例标题",
  "caseNumber": "案号，如 (2023) 京 0105 民初 1234 号",
  "court": "审理法院全称",
  "disputeType": "纠纷类型，如 劳动争议、合同纠纷、侵权责任 等",
  "summary": "500 字以内的案情摘要",
  "judgment": "法院裁判结果与理由",
  "citedLaws": ["引用的法律条文"],
  "judgmentDate": "判决日期，格式 YYYY-MM-DD",
  "source": "中国裁判文书网（模拟生成）"
}`;

    const raw = await this.chat(
      `请根据以下描述生成案例：\n${input.description}`,
      { system, temperature: 0.5, responseFormat: 'json_object', maxTokens: 2500 },
    );

    try {
      const parsed = JSON.parse(raw) as GeneratedCase;
      if (!parsed.title || !parsed.caseNumber) {
        throw new Error('生成结果缺少必要字段');
      }
      return {
        source: '中国裁判文书网（AI 模拟生成）',
        ...parsed,
      };
    } catch (err: any) {
      this.logger.warn(`案例生成结果解析失败: ${err.message}`);
      throw new Error('案例生成结果解析失败');
    }
  }
}
