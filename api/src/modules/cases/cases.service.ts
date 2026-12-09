import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LegalCase } from './entities/legal-case.entity';
import { QueryCaseDto } from './dto/query-case.dto';
import { GenerateCaseDto } from './dto/generate-case.dto';
import { cosineSimilarity } from '../../common/utils/vector.util';
import { AiService } from '../ai/ai.service';
import { EmbeddingService } from '../ai/embedding.service';

/**
 * 案例检索服务
 * 提供案例分页检索、详情查询与向量相似检索
 */
@Injectable()
export class CasesService {
  constructor(
    @InjectRepository(LegalCase)
    private readonly caseRepository: Repository<LegalCase>,
    private readonly aiService: AiService,
    private readonly embeddingService: EmbeddingService,
  ) {}

  /**
   * 分页检索案例
   * @param query 检索条件（纠纷类型、法院、分页）
   * @returns 分页案例列表
   */
  async findAll(query: QueryCaseDto) {
    const { dispute_type, court, page = 1, limit = 10 } = query;
    const qb = this.caseRepository.createQueryBuilder('case');

    if (dispute_type) {
      qb.andWhere('case.disputeType = :dispute_type', { dispute_type });
    }
    if (court) {
      qb.andWhere('case.court LIKE :court', { court: `%${court}%` });
    }

    qb.orderBy('case.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  /**
   * AI 生成案例
   * @param dto 生成描述
   * @returns 创建后的案例
   */
  async generate(dto: GenerateCaseDto) {
    const generated = await this.aiService.generateCase(dto.description);
    if (!generated || !generated.title) {
      throw new BadRequestException('案例生成失败，请重试');
    }

    const embeddingText = `${generated.title} ${generated.summary} ${generated.judgment} ${generated.court} ${generated.disputeType}`;
    const embedding = await this.embeddingService.embed(embeddingText);

    const legalCase = this.caseRepository.create({
      title: generated.title,
      caseNumber: generated.caseNumber,
      court: generated.court,
      disputeType: generated.disputeType,
      summary: generated.summary,
      judgment: generated.judgment,
      citedLaws: generated.citedLaws || [],
      judgmentDate: generated.judgmentDate ? new Date(generated.judgmentDate) : new Date(),
      source: generated.source || 'AI 生成',
      embedding,
      embeddingModel: 'ai-generated',
    });

    const saved = await this.caseRepository.save(legalCase);
    return saved;
  }

  /**
   * 查询案例详情
   * @param id 案例 ID
   * @returns 案例详情
   */
  async findOne(id: string) {
    const legalCase = await this.caseRepository.findOne({ where: { id: Number(id) } });
    if (!legalCase) {
      throw new NotFoundException(`案例不存在: ${id}`);
    }
    return legalCase;
  }

  /**
   * 根据纠纷类型推荐案例
   * @param disputeType 纠纷类型
   * @param limit 返回条数
   * @returns 推荐案例列表
   */
  async recommend(disputeType: string, limit = 5) {
    if (!disputeType) {
      throw new BadRequestException('纠纷类型不能为空');
    }
    const cases = await this.caseRepository.find({
      where: { disputeType },
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return cases;
  }

  /**
   * 向量相似度检索案例
   * @param vector 查询向量
   * @param limit 返回条数
   * @returns 相似案例列表
   */
  async findSimilar(vector: number[], limit = 5) {
    if (!vector || vector.length === 0) {
      throw new BadRequestException('查询向量为空');
    }
    const cases = await this.caseRepository.find({
      select: ['id', 'title', 'court', 'disputeType', 'summary', 'embedding'],
    });
    return cases
      .filter((c) => Array.isArray(c.embedding) && c.embedding.length === vector.length)
      .map((c) => ({
        id: c.id,
        title: c.title,
        court: c.court,
        disputeType: c.disputeType,
        summary: c.summary,
        similarity: cosineSimilarity(vector, c.embedding),
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
  }
}
