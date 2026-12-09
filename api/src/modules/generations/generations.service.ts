import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { DocumentGeneration } from './entities/document-generation.entity';
import { Document } from '../documents/entities/document.entity';
import { User } from '../users/entities/user.entity';
import { LegalCase } from '../cases/entities/legal-case.entity';
import { LawRegulation } from '../laws/entities/law-regulation.entity';
import { AiService } from '../ai/ai.service';
import { EmbeddingService } from '../ai/embedding.service';
import { GenerationStatus } from '../../common/enums/roles.enum';
import { cosineSimilarity } from '../../common/utils/vector.util';
import { ExtractFactsDto } from './dto/extract-facts.dto';
import { ConfirmFactsDto } from './dto/confirm-facts.dto';
import { GenerateDocumentDto } from './dto/generate-document.dto';

/**
 * 文书生成服务
 * 负责案情要素提取、案情确认、文书生成与历史记录查询
 */
@Injectable()
export class GenerationsService {
  constructor(
    @InjectRepository(DocumentGeneration)
    private readonly generationRepository: Repository<DocumentGeneration>,
    private readonly aiService: AiService,
    private readonly embeddingService: EmbeddingService,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * 第一步：提取案情要素
   * @param dto 案情描述
   * @returns 结构化案情要素
   */
  async extractFacts(dto: ExtractFactsDto) {
    // 组合案情描述后委托 FactsExtractorAgent 提取结构化要素
    const description = `纠纷类型：${dto.dispute_type}\n案情事实：${dto.facts}\n诉讼请求：${dto.claims}`;
    const facts = await this.aiService.extractFacts({ description });
    return { facts };
  }

  /**
   * 第二步：确认案情并获取推荐案例/法条
   * @param dto 确认后的案情要素
   * @returns 案情确认结果与推荐
   */
  async confirmFacts(dto: ConfirmFactsDto) {
    // 基于纠纷类型做简单推荐（向量检索在生成阶段使用）
    const similarCases = await this.findSimilarCasesFromDto(dto);
    const relatedLaws = await this.findRelatedLawsFromDto(dto);
    return {
      confirmed: dto,
      recommendedCases: similarCases,
      relatedLaws,
    };
  }

  /**
   * 第三步：生成法律文书
   * @param dto 生成参数
   * @param user 当前用户
   * @returns 生成结果
   */
  async generateDocument(dto: GenerateDocumentDto, user: User) {
    const record = this.generationRepository.create({
      title: dto.title,
      prompt: JSON.stringify(dto),
      status: GenerationStatus.processing,
      user,
      model: 'orchestrator',
      progress: 10,
    });
    await this.generationRepository.save(record);

    try {
      // 将 DTO 转为案情要素对象，交由 DocumentGeneratorAgent 生成文书
      const facts = this.dtoToFacts(dto);
      record.progress = 40;
      await this.generationRepository.save(record);

      const content = await this.aiService.generateDocument(facts, dto.doc_type);

      // 生成后交由 RiskAnalyzerAgent 做风险研判
      record.progress = 80;
      const risk = await this.aiService.analyzeRisk(facts, content);

      record.result = content;
      record.riskReport = JSON.stringify(risk);
      record.status = GenerationStatus.completed;
      record.progress = 100;
      await this.generationRepository.save(record);

      // 同时落库到 documents 表，使生成的文书可在「历史记录 / 文书详情」中查看
      const document = this.dataSource.getRepository(Document).create({
        title: dto.title,
        type: dto.doc_type,
        disputeType: dto.dispute_type,
        content,
        rawInput: JSON.stringify(dto),
        summary: `${dto.dispute_type} - ${dto.title}`,
        status: 'generated',
        user,
      });
      const savedDoc = await this.dataSource.getRepository(Document).save(document);

      return {
        id: record.id,
        documentId: savedDoc.id,
        content,
        risk,
        status: record.status,
      };
    } catch (error) {
      record.status = GenerationStatus.failed;
      record.error = error.message;
      await this.generationRepository.save(record);
      throw new InternalServerErrorException('文书生成失败：' + error.message);
    }
  }

  /**
   * 查询当前用户的生成历史
   * @param user 当前用户
   * @param page 页码
   * @param limit 每页条数
   * @returns 历史分页列表
   */
  async findHistory(user: User, page = 1, limit = 10) {
    const [items, total] = await this.generationRepository.findAndCount({
      where: { user: { id: user.id } },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total, page, limit };
  }

  /**
   * 根据生成记录 ID 查询详情
   * @param id 记录 ID
   * @param user 当前用户
   */
  async findOne(id: string, user: User) {
    const record = await this.generationRepository.findOne({ where: { id: Number(id) } });
    if (!record) {
      throw new NotFoundException(`生成记录不存在: ${id}`);
    }
    if (record.userId !== user.id && user.role !== 'admin') {
      throw new BadRequestException('无权访问该记录');
    }
    return record;
  }

  /**
   * 将生成 DTO 转换为案情要素对象，供 Agent 使用
   */
  private dtoToFacts(dto: GenerateDocumentDto): Record<string, any> {
    return {
      title: dto.title,
      docType: dto.doc_type,
      disputeType: dto.dispute_type,
      plaintiff: dto.plaintiff,
      defendant: dto.defendant,
      incidentTime: dto.incident_time,
      facts: dto.facts,
      claims: dto.claims,
      evidence: dto.evidence ?? [],
      applicableLaws: dto.applicable_laws ?? [],
    };
  }

  /**
   * 风险分析：对已有案情要素（与可选文书）进行风险研判
   * @param facts 案情要素
   * @param document 可选文书正文
   */
  async analyzeRisk(facts: Record<string, any>, document?: string) {
    return this.aiService.analyzeRisk(facts, document);
  }

  /**
   * 根据 DTO 获取相似案例（向量检索）
   */
  private async findSimilarCasesFromDto(dto: ConfirmFactsDto) {
    try {
      const vector = await this.embeddingService.embed(dto.facts);
      const cases = await this.dataSource
        .getRepository(LegalCase)
        .find({ select: ['id', 'title', 'court', 'embedding'] });
      return cases
        .filter((c) => Array.isArray(c.embedding) && c.embedding.length === vector.length)
        .map((c) => ({
          id: c.id,
          title: c.title,
          court: c.court,
          similarity: cosineSimilarity(vector, c.embedding),
        }))
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, 5);
    } catch {
      return [];
    }
  }

  /**
   * 根据 DTO 获取相关法条（向量检索）
   */
  private async findRelatedLawsFromDto(dto: ConfirmFactsDto) {
    try {
      const vector = await this.embeddingService.embed(dto.facts);
      const laws = await this.dataSource
        .getRepository(LawRegulation)
        .find({ select: ['id', 'title', 'articleNumber', 'embedding'] });
      return laws
        .filter((l) => Array.isArray(l.embedding) && l.embedding.length === vector.length)
        .map((l) => ({
          id: l.id,
          title: l.title,
          articleNumber: l.articleNumber,
          similarity: cosineSimilarity(vector, l.embedding),
        }))
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, 5);
    } catch {
      return [];
    }
  }
}
