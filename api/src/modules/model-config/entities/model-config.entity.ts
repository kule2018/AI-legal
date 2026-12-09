import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/**
 * AI 模型配置实体
 * 对应产品文档中的「AI模型配置管理」：支持多家供应商、多模型、
 * 按类型（对话/嵌入）分类、启用禁用与排序。
 * API Key 以加密形式存储，读取时脱敏返回。
 */
@Entity('ai_model_configs')
export class ModelConfig {
  @PrimaryGeneratedColumn()
  id: number;

  /** 配置名称，便于后台辨识，如「OpenAI-主力」 */
  @Column({ type: 'varchar', length: 100 })
  name: string;

  /** 供应商：openai / deepseek / qwen / azure / ollama 等 */
  @Column({ type: 'varchar', length: 50 })
  @Index()
  provider: string;

  /** 模型类型：chat（对话生成）/ embedding（向量嵌入） */
  @Column({ type: 'varchar', length: 20, default: 'chat' })
  @Index()
  type: 'chat' | 'embedding';

  /** 具体模型标识，如 gpt-4o、deepseek-chat、text-embedding-3-small */
  @Column({ type: 'varchar', length: 100 })
  model: string;

  /** 接口地址（OpenAI 兼容格式） */
  @Column({ type: 'varchar', length: 512, nullable: true })
  baseUrl: string;

  /** 加密后的 API Key（明文不入库） */
  @Column({ type: 'varchar', length: 1024, nullable: true })
  apiKeyEnc: string;

  /** 附加参数 JSON（temperature、top_p、max_tokens 等） */
  @Column({ type: 'text', nullable: true })
  extra: string;

  /** 是否启用：禁用后不可被 agent 选用 */
  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  /** 排序权重，越小越优先（自动选用时取最小） */
  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
