/**
 * AI 服务模块
 * 封装多 Agent 编排、大语言模型调用、向量嵌入、案情解析、文书生成等能力
 */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiService } from './ai.service';
import { EmbeddingService } from './embedding.service';
import { FactsExtractorAgent } from './agents/facts-extractor.agent';
import { DocumentGeneratorAgent } from './agents/document-generator.agent';
import { RiskAnalyzerAgent } from './agents/risk-analyzer.agent';
import { CaseGeneratorAgent } from './agents/case-generator.agent';
import { AgentOrchestrator } from './agents/orchestrator';
import { ModelConfigModule } from '../model-config/model-config.module';

@Module({
  imports: [ConfigModule, ModelConfigModule],
  providers: [
    AiService,
    EmbeddingService,
    FactsExtractorAgent,
    DocumentGeneratorAgent,
    RiskAnalyzerAgent,
    CaseGeneratorAgent,
    AgentOrchestrator,
  ],
  exports: [AiService, EmbeddingService],
})
export class AiModule {}
