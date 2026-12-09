import { Injectable, Logger } from '@nestjs/common';
import { AgentOrchestrator } from './agents/orchestrator';
import { RiskAnalyzerAgent } from './agents/risk-analyzer.agent';

/**
 * AI 服务
 * 对外统一门面：文书生成相关的 AI 能力现由内部多 Agent 编排器（AgentOrchestrator）
 * 协调完成。各专职 Agent（案情抽取/文书生成/风险分析）自行决定使用哪个模型配置。
 */
@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(private readonly orchestrator: AgentOrchestrator) {}

  /** 第一步：提取案情要素（委托 FactsExtractorAgent） */
  async extractFacts(dto: { description: string }) {
    return this.orchestrator.extractFacts(dto.description);
  }

  /** 第二步：确认案情并获取推荐案例/法条（这里返回抽取结果 + 占位推荐） */
  async confirmFacts(dto: {
    facts: Record<string, any>;
    docType: string;
    recommendedCases?: any[];
    recommendedLaws?: any[];
  }) {
    return {
      facts: dto.facts,
      docType: dto.docType,
      recommendedCases: dto.recommendedCases || [],
      recommendedLaws: dto.recommendedLaws || [],
      confirmed: true,
    };
  }

  /** 第三步：生成法律文书（委托 DocumentGeneratorAgent） */
  async generateDocument(facts: Record<string, any>, docType: string): Promise<string> {
    return this.orchestrator.generateDocument(docType, facts);
  }

  /** 风险分析（委托 RiskAnalyzerAgent） */
  async analyzeRisk(facts: Record<string, any>, document?: string) {
    return this.orchestrator.analyzeRisk(facts, document);
  }

  /** 案例生成（委托 CaseGeneratorAgent） */
  async generateCase(description: string) {
    return this.orchestrator.generateCase(description);
  }

  /** 文书类型中文名映射（兼容中英文） */
  getDocumentTypeName(type: string): string {
    const map: Record<string, string> = {
      'civil-complaint': '民事起诉状',
      'civil-defense': '民事答辩状',
      'criminal-defense': '刑事辩护词',
      'labor-arbitration': '劳动仲裁申请书',
      'consultation': '法律咨询意见书',
    };
    return map[type] || type;
  }
}
