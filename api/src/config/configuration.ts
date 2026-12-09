/**
 * 应用配置工厂
 * 将环境变量组织为结构化配置对象，便于业务模块注入使用
 */
export const configuration = () => ({
  // 应用基础配置
  app: {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.API_PORT || '3001', 10),
    baseUrl: process.env.API_BASE_URL || 'http://localhost:3001',
  },

  // 数据库配置
  // 优先使用 DATABASE_URL；否则由 MYSQL_* 系列拼接，保证两种配置方式都可用
  database: {
    url:
      process.env.DATABASE_URL ||
      (process.env.MYSQL_HOST
        ? `mysql://${process.env.MYSQL_USER || 'legaldoc'}:${process.env.MYSQL_PASSWORD || 'legaldoc_dev'}@${process.env.MYSQL_HOST}:${process.env.MYSQL_PORT || 3306}/${process.env.MYSQL_DB || 'legal_doc_db'}`
        : undefined),
  },

  // Redis 配置
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },

  // JWT 认证配置
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  // 对象存储配置（S3 兼容，如 RustFS / MinIO / AWS S3）
  s3: {
    endpoint: process.env.S3_ENDPOINT || 'http://localhost:8000',
    region: process.env.S3_REGION || 'us-east-1',
    accessKey: process.env.S3_ACCESS_KEY,
    secretKey: process.env.S3_SECRET_KEY,
    bucket: process.env.S3_BUCKET || 'legal-documents',
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true' || true,
  },

  // 大语言模型配置
  llm: {
    baseUrl: process.env.LLM_BASE_URL || 'https://api.openai.com/v1',
    apiKey: process.env.LLM_API_KEY,
    model: process.env.LLM_MODEL || 'gpt-4o-mini',
  },

  // 向量嵌入模型配置
  embedding: {
    baseUrl: process.env.EMBEDDING_BASE_URL || 'https://api.openai.com/v1',
    apiKey: process.env.EMBEDDING_API_KEY,
    model: process.env.EMBEDDING_MODEL || 'text-embedding-3-small',
    dimension: parseInt(process.env.EMBEDDING_DIMENSION || '1536', 10),
  },
});
