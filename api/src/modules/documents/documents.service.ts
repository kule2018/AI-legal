import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from './entities/document.entity';
import { User } from '../users/entities/user.entity';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { QueryDocumentDto } from './dto/query-document.dto';
import { DocumentType } from '../../common/enums/roles.enum';
import { cosineSimilarity } from '../../common/utils/vector.util';

/**
 * 文书服务
 * 处理文书的增删改查、相似文书检索等逻辑
 */
@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
  ) {}

  /**
   * 创建文书草稿
   * @param dto 创建数据
   * @param userId 当前用户 ID
   * @returns 创建后的文书
   */
  async create(dto: CreateDocumentDto, userId: number) {
    // 兼容原接口字段（dispute_type / facts / claims）映射到 title 等字段
    const doc = this.documentRepository.create({
      title: dto.title,
      type: dto.doc_type,
      summary: dto.summary,
      rawInput:
        `纠纷类型: ${dto.dispute_type}\n事实: ${dto.facts}\n诉求: ${dto.claims}`,
      content: dto.content,
      user: { id: userId },
      status: 'draft',
      disputeType: dto.dispute_type,
      tags: dto.dispute_type ? [dto.dispute_type] : [],
    });
    return this.documentRepository.save(doc);
  }

  /**
   * 分页查询当前用户的文书列表
   * @param query 查询条件
   * @param user 当前用户（admin 可见全部）
   * @returns 分页列表
   */
  async findAll(query: QueryDocumentDto, user: User) {
    const { dispute_type, doc_type, status, page = 1, limit = 10 } = query;
    const qb = this.documentRepository.createQueryBuilder('doc');

    // 非管理员仅能查看自己的文书
    if (user.role !== 'admin') {
      qb.innerJoin('doc.user', 'u').andWhere('u.id = :userId', { userId: user.id });
    }
    if (dispute_type) {
      qb.andWhere('doc.disputeType = :dispute_type', { dispute_type });
    }
    if (doc_type) {
      qb.andWhere('doc.type = :doc_type', { doc_type });
    }
    if (status) {
      qb.andWhere('doc.status = :status', { status });
    }

    qb.orderBy('doc.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  /**
   * 查询单篇文书详情
   * @param id 文书 ID
   * @param user 当前用户
   * @returns 文书详情
   */
  async findOne(id: string, user: User) {
    const doc = await this.documentRepository.findOne({ where: { id: Number(id) } });
    if (!doc) {
      throw new NotFoundException(`文书不存在: ${id}`);
    }
    if (user.role !== 'admin' && doc.userId !== user.id) {
      throw new ForbiddenException('无权访问该文书');
    }
    return doc;
  }

  /**
   * 更新文书
   * @param id 文书 ID
   * @param dto 更新数据
   * @param user 当前用户
   * @returns 更新后的文书
   */
  async update(id: string, dto: UpdateDocumentDto, user: User) {
    const doc = await this.findOne(id, user);

    if (dto.doc_type) doc.type = dto.doc_type;
    if (dto.title !== undefined) doc.title = dto.title;
    if (dto.summary !== undefined) doc.summary = dto.summary;
    if (dto.dispute_type !== undefined) doc.disputeType = dto.dispute_type;
    if (dto.facts !== undefined) {
      doc.rawInput = `纠纷类型: ${dto.dispute_type ?? ''}\n事实: ${dto.facts}\n诉求: ${dto.claims ?? ''}`;
    }
    if (dto.content !== undefined) doc.content = dto.content;
    if (dto.status !== undefined) doc.status = dto.status;

    return this.documentRepository.save(doc);
  }

  /**
   * 删除文书
   * @param id 文书 ID
   * @param user 当前用户
   */
  async remove(id: string, user: User) {
    const doc = await this.findOne(id, user);
    await this.documentRepository.remove(doc);
    return { success: true };
  }

  /**
   * 向量相似度检索相似文书
   * @param vector 查询向量
   * @param limit 返回条数
   * @returns 相似文书列表
   */
  async findSimilar(vector: number[], limit = 5) {
    if (!vector || vector.length === 0) {
      throw new BadRequestException('查询向量为空');
    }
    const docs = await this.documentRepository.find({
      select: ['id', 'title', 'type', 'summary', 'embedding'],
    });
    return docs
      .filter((d) => Array.isArray(d.embedding) && d.embedding.length === vector.length)
      .map((d) => ({
        id: d.id,
        title: d.title,
        type: d.type,
        summary: d.summary,
        similarity: cosineSimilarity(vector, d.embedding),
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
  }
}
