import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ModelConfig } from './entities/model-config.entity';
import { CreateModelConfigDto } from './dto/create-model-config.dto';
import { UpdateModelConfigDto } from './dto/update-model-config.dto';
import { QueryModelConfigDto } from './dto/query-model-config.dto';
import { CryptoUtil } from '../../common/utils/crypto.util';

/** 返回前端的脱敏视图 */
export interface ModelConfigView {
  id: number;
  name: string;
  provider: string;
  type: 'chat' | 'embedding';
  model: string;
  baseUrl: string;
  apiKeyMasked: string | null;
  extra: Record<string, any> | null;
  enabled: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResolvedModel {
  provider: string;
  model: string;
  baseUrl?: string;
  apiKey: string;
  extra: Record<string, any>;
}

@Injectable()
export class ModelConfigService {
  private readonly logger = new Logger(ModelConfigService.name);

  constructor(
    @InjectRepository(ModelConfig)
    private readonly repo: Repository<ModelConfig>,
    private readonly configService: ConfigService,
  ) {}

  /** 实体 -> 脱敏视图 */
  private toView(entity: ModelConfig): ModelConfigView {
    return {
      id: entity.id,
      name: entity.name,
      provider: entity.provider,
      type: entity.type,
      model: entity.model,
      baseUrl: entity.baseUrl,
      apiKeyMasked: entity.apiKeyEnc ? CryptoUtil.mask(CryptoUtil.decrypt(this.configService, entity.apiKeyEnc)) : null,
      extra: entity.extra ? JSON.parse(entity.extra) : null,
      enabled: entity.enabled,
      sortOrder: entity.sortOrder,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  async create(dto: CreateModelConfigDto): Promise<ModelConfigView> {
    const entity = this.repo.create({
      name: dto.name,
      provider: dto.provider,
      type: dto.type,
      model: dto.model,
      baseUrl: dto.baseUrl,
      apiKeyEnc: dto.apiKey ? CryptoUtil.encrypt(this.configService, dto.apiKey) : null,
      extra: dto.extra ? JSON.stringify(dto.extra) : null,
      enabled: dto.enabled ?? true,
      sortOrder: dto.sortOrder ?? 0,
    });
    const saved = await this.repo.save(entity);
    this.logger.log(`创建模型配置: ${saved.name} (${saved.type}/${saved.provider})`);
    return this.toView(saved);
  }

  async findAll(query: QueryModelConfigDto): Promise<ModelConfigView[]> {
    const where: any = {};
    if (query.type) where.type = query.type;
    if (query.provider) where.provider = query.provider;
    if (query.enabled !== undefined) where.enabled = query.enabled;

    const list = await this.repo.find({ where, order: { sortOrder: 'ASC', id: 'ASC' } });
    return list.map((e) => this.toView(e));
  }

  async findOne(id: number): Promise<ModelConfigView> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`模型配置 #${id} 不存在`);
    return this.toView(entity);
  }

  async update(id: number, dto: UpdateModelConfigDto): Promise<ModelConfigView> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`模型配置 #${id} 不存在`);

    Object.assign(entity, {
      name: dto.name ?? entity.name,
      provider: dto.provider ?? entity.provider,
      type: dto.type ?? entity.type,
      model: dto.model ?? entity.model,
      baseUrl: dto.baseUrl ?? entity.baseUrl,
      extra: dto.extra !== undefined ? (dto.extra ? JSON.stringify(dto.extra) : null) : entity.extra,
      enabled: dto.enabled ?? entity.enabled,
      sortOrder: dto.sortOrder ?? entity.sortOrder,
    });

    // apiKey 仅在有传值时更新（传空字符串表示清空）
    if (dto.apiKey !== undefined) {
      entity.apiKeyEnc = dto.apiKey ? CryptoUtil.encrypt(this.configService, dto.apiKey) : null;
    }

    const saved = await this.repo.save(entity);
    this.logger.log(`更新模型配置: ${saved.name}`);
    return this.toView(saved);
  }

  async remove(id: number): Promise<{ id: number }> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`模型配置 #${id} 不存在`);
    await this.repo.remove(entity);
    this.logger.log(`删除模型配置: ${entity.name}`);
    return { id };
  }

  async toggleEnabled(id: number, enabled: boolean): Promise<ModelConfigView> {
    return this.update(id, { enabled });
  }

  /**
   * 自动选用：按类型返回排序最靠前且启用的配置（用于 agent 默认模型）
   * 未配置则返回 null，由调用方回退到环境变量默认模型
   */
  async resolveActive(type: 'chat' | 'embedding'): Promise<ResolvedModel | null> {
    const entity = await this.repo.findOne({
      where: { type, enabled: true },
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
    if (!entity) return null;
    return {
      provider: entity.provider,
      model: entity.model,
      baseUrl: entity.baseUrl,
      apiKey: entity.apiKeyEnc ? CryptoUtil.decrypt(this.configService, entity.apiKeyEnc) : '',
      extra: entity.extra ? JSON.parse(entity.extra) : {},
    };
  }
}
