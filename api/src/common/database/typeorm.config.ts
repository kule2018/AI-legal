import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { SnakeNamingStrategy } from './snake-naming.strategy';

/**
 * 构建 TypeORM 数据源配置
 * 根据环境变量切换开发/生产数据库连接，使用 MySQL 作为持久化存储。
 * 向量检索采用应用层余弦相似度计算（MySQL 无原生 pgvector 支持）。
 */
export const getTypeOrmConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => {
  const isProd = configService.get<string>('NODE_ENV') === 'production';

  // 优先使用 DATABASE_URL，否则回退到 MYSQL_* 系列变量
  // 兼容 .env 仅配 DATABASE_URL 或仅配 MYSQL_* 两种情况
  const databaseUrl = configService.get<string>('DATABASE_URL');
  const baseConfig: TypeOrmModuleOptions =
    databaseUrl && databaseUrl.startsWith('mysql')
      ? {
          type: 'mysql',
          url: databaseUrl,
          charset: 'utf8mb4',
        }
      : {
          type: 'mysql',
          host: configService.get<string>('MYSQL_HOST', 'localhost'),
          port: configService.get<number>('MYSQL_PORT', 3306),
          username: configService.get<string>('MYSQL_USER', 'legaldoc'),
          password: configService.get<string>('MYSQL_PASSWORD', 'legaldoc_dev'),
          database: configService.get<string>('MYSQL_DB', 'legal_doc_db'),
          charset: 'utf8mb4',
        };

  return {
    ...baseConfig,
    // 统一使用 snake_case 命名，兼容原生 SQL 查询
    namingStrategy: new SnakeNamingStrategy(),
    // 自动同步表结构：默认开发环境开启；生产环境关闭（应使用迁移）。
    // 通过 DB_SYNCHRONIZE=true 可在首次部署时让 App 依据全部实体自动建表，建表后建议改回 false。
    synchronize:
      configService.get<string>('DB_SYNCHRONIZE') !== undefined
        ? configService.get<string>('DB_SYNCHRONIZE') === 'true'
        : !isProd,
    logging: !isProd,
    // 容器/本地 DB 未就绪时自动重试，避免冷启动直接崩溃
    retryAttempts: isProd ? 3 : 10,
    retryDelay: 3000,
    entities: [__dirname + '/../../modules/**/*.entity{.ts,.js}'],
    extra: {
      connectionLimit: configService.get<number>('MYSQL_POOL_MAX', 10),
      connectTimeout: 5000,
      // 连接空闲超时后自动重连，防止长连接被中间件断开
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
    },
    ssl: isProd ? { rejectUnauthorized: false } : false,
  };
};
