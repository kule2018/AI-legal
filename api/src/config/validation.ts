/**
 * 环境变量校验 Schema
 * 使用 Joi 在应用启动时校验必要的环境变量是否配置正确
 * 注：NestJS 默认未引入 joi，此处使用 class-validator 风格的描述占位
 * 实际项目中可安装 joi 或 @hapi/joi 进行严格校验
 */
import * as Joi from 'joi';

/**
 * 环境变量校验规则
 */
export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  API_PORT: Joi.number().port().default(3001),
  // 数据库连接：DATABASE_URL 或 MYSQL_* 系列二选一
  DATABASE_URL: Joi.string().optional(),
  MYSQL_HOST: Joi.string().optional(),
  MYSQL_PORT: Joi.number().port().default(3306),
  MYSQL_USER: Joi.string().optional(),
  MYSQL_PASSWORD: Joi.string().allow('').optional(),
  MYSQL_DB: Joi.string().optional(),
  REDIS_URL: Joi.string().uri().default('redis://localhost:6379'),
  JWT_SECRET: Joi.string().min(16).required(),
  JWT_EXPIRES_IN: Joi.string().default('7d'),
  LLM_BASE_URL: Joi.string().uri().default('https://api.openai.com/v1'),
  // API Key 开发期允许为空（可先用占位模型），生产必须由真实密钥注入
  LLM_API_KEY: Joi.string().allow('').default(''),
  LLM_MODEL: Joi.string().default('gpt-4o-mini'),
  EMBEDDING_BASE_URL: Joi.string().uri().default('https://api.openai.com/v1'),
  EMBEDDING_API_KEY: Joi.string().allow('').default(''),
  EMBEDDING_MODEL: Joi.string().default('text-embedding-3-small'),
  EMBEDDING_DIMENSION: Joi.number().integer().positive().default(1536),
});
