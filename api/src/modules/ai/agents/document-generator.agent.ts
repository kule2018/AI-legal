import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseAgent } from './base.agent';
import { ModelConfigService } from '../../model-config/model-config.service';

export interface GenerateInput {
  docType: string;
  facts: Record<string, any>;
  userName?: string;
}

/**
 * 文书生成 Agent
 * 职责：根据确认后的案情要素生成正式法律文书正文
 */
@Injectable()
export class DocumentGeneratorAgent extends BaseAgent {
  readonly name = 'DocumentGenerator';

  constructor(
    configService: ConfigService,
    modelConfigService: ModelConfigService,
  ) {
    super(configService, modelConfigService, 'chat');
  }

  async generate(input: GenerateInput): Promise<string> {
    const system = `你是一名专业法律文书起草助手。请依据用户确认后的案情要素，
撰写一份规范、严谨、符合中国法律文书格式的《${input.docType}》。
要求：结构完整（首部、当事人信息、诉讼请求、事实与理由、结尾）、用语正式、逻辑清晰。
直接输出文书正文，不要包含多余解释。`;

    const factsText = JSON.stringify(input.facts, null, 2);
    return this.chat(`案情要素：\n${factsText}`, { system, temperature: 0.4, maxTokens: 4000 });
  }
}
