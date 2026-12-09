import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LawRegulation } from './entities/law-regulation.entity';
import { QueryLawDto } from './dto/query-law.dto';
import { cosineSimilarity } from '../../common/utils/vector.util';

/**
 * 法规查询服务
 * 提供法规分页检索、详情查询与向量相似检索
 */
@Injectable()
export class LawsService {
  constructor(
    @InjectRepository(LawRegulation)
    private readonly lawRepository: Repository<LawRegulation>,
  ) {}

  /**
   * 分页检索法规
   * @param query 检索条件（类别、关键词、分页）
   * @returns 分页法规列表
   */
  async findAll(query: QueryLawDto) {
    const { category, keyword, page = 1, limit = 10 } = query;
    const qb = this.lawRepository.createQueryBuilder('law');

    if (category) {
      qb.andWhere('law.category = :category', { category });
    }

    if (keyword) {
      qb.andWhere('law.title LIKE :kw OR law.content LIKE :kw OR law.articleNumber LIKE :kw', {
        kw: `%${keyword}%`,
      });
    }

    qb.orderBy('law.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  /**
   * 查询法规详情
   * @param id 法规 ID
   * @returns 法规详情
   */
  async findOne(id: string) {
    const law = await this.lawRepository.findOne({ where: { id: Number(id) } });
    if (!law) {
      throw new NotFoundException(`法规不存在: ${id}`);
    }
    return law;
  }

  /**
   * 根据关键词推荐相关法条
   * @param keyword 关键词（类别或标题关键字）
   * @param limit 返回条数
   * @returns 法条列表
   */
  async recommend(keyword: string, limit = 5) {
    if (!keyword) {
      throw new BadRequestException('关键词不能为空');
    }
    const laws = await this.lawRepository
      .createQueryBuilder('law')
      .where('law.category LIKE :kw OR law.title LIKE :kw OR law.content LIKE :kw', {
        kw: `%${keyword}%`,
      })
      .orderBy('law.createdAt', 'DESC')
      .take(limit)
      .getMany();
    return laws;
  }

  /**
   * 向量相似度检索法规
   * @param vector 查询向量
   * @param limit 返回条数
   * @returns 相似法规列表
   */
  async findSimilar(vector: number[], limit = 5) {
    if (!vector || vector.length === 0) {
      throw new BadRequestException('查询向量为空');
    }
    const laws = await this.lawRepository.find({
      select: ['id', 'title', 'articleNumber', 'category', 'content', 'embedding'],
    });
    return laws
      .filter((l) => Array.isArray(l.embedding) && l.embedding.length === vector.length)
      .map((l) => ({
        id: l.id,
        title: l.title,
        articleNumber: l.articleNumber,
        category: l.category,
        content: l.content,
        similarity: cosineSimilarity(vector, l.embedding),
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
  }
}
