import { Injectable } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { FactsExtractorAgent } from './facts-extractor.agent';
import { DocumentGeneratorAgent } from './document-generator.agent';
import { RiskAnalyzerAgent } from './risk-analyzer.agent';
import { CaseGeneratorAgent } from './case-generator.agent';

export interface PipelineResult {
  facts: Record<string, any>;
  document: string;
  risk: import('./risk-analyzer.agent').RiskReport;
}

/**
 * Agent 编排器
 * 串联多个专职 Agent，形成「案情抽取 → 文书生成 → 风险分析」流水线。
 * 各 Agent 内部自行决定使用哪个模型配置，互不耦合。
 */
@Injectable()
export class AgentOrchestrator {
  private readonly logger = new Logger(AgentOrchestrator.name);

  constructor(
    private readonly factsExtractor: FactsExtractorAgent,
    private readonly documentGenerator: DocumentGeneratorAgent,
    private readonly riskAnalyzer: RiskAnalyzerAgent,
    private readonly caseGenerator: CaseGeneratorAgent,
  ) {}

  /** 单步：抽取案情 */
  async extractFacts(description: string) {
    this.logger.log(`[${this.factsExtractor.name}] 开始抽取案情要素`);
    return this.factsExtractor.extract(description);
  }

  /** 单步：生成文书 */
  async generateDocument(docType: string, facts: Record<string, any>) {
    this.logger.log(`[${this.documentGenerator.name}] 开始生成文书: ${docType}`);
    return this.documentGenerator.generate({ docType, facts });
  }

  /** 单步：风险分析 */
  async analyzeRisk(facts: Record<string, any>, document?: string) {
    this.logger.log(`[${this.riskAnalyzer.name}] 开始风险分析`);
    return this.riskAnalyzer.analyze(facts, document);
  }

  /** 单步：生成裁判案例 */
  async generateCase(description: string) {
    this.logger.log(`[${this.caseGenerator.name}] 开始生成案例`);
    return this.caseGenerator.generate({ description });
  }

  /**
   * 全流程：从案情描述一步生成文书并附风险报告
   */
  async runPipeline(description: string, docType: string): Promise<PipelineResult> {
    const facts = await this.extractFacts(description);
    const document = await this.generateDocument(docType, facts);
    const risk = await this.analyzeRisk(facts, document);
    return { facts, document, risk };
  }
}
