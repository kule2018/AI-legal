import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemConfig } from './entities/system-config.entity';

/**
 * 系统配置服务
 * 提供配置项的读写能力
 */
@Injectable()
export class SystemService {
  constructor(
    @InjectRepository(SystemConfig)
    private readonly configRepository: Repository<SystemConfig>,
  ) {}

  /**
   * 获取所有配置项
   */
  async findAll() {
    return this.configRepository.find({ order: { key: 'ASC' } });
  }

  /**
   * 根据 key 获取单个配置
   * @param key 配置键
   */
  async getByKey(key: string) {
    const config = await this.configRepository.findOne({ where: { key } });
    if (!config) {
      throw new NotFoundException(`配置不存在: ${key}`);
    }
    return config;
  }

  /**
   * 设置/更新配置（不存在则创建）
   * @param key 配置键
   * @param value 配置值
   * @param description 描述
   */
  async set(key: string, value: string, description?: string) {
    let config = await this.configRepository.findOne({ where: { key } });
    if (config) {
      config.value = value;
      if (description !== undefined) config.description = description;
    } else {
      config = this.configRepository.create({ key, value, description });
    }
    return this.configRepository.save(config);
  }
}
