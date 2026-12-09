/**
 * NestJS 应用入口文件
 * 负责初始化 HTTP 服务、注册全局中间件、异常过滤器、拦截器、Swagger 文档等
 */
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger, INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

/**
 * 启动前预检：确认核心依赖（数据库）可连接
 * 仅做一次性 ping，失败则抛出清晰错误，便于快速定位而非卡在 ORM 重试中
 */
async function preflightCheck(app: INestApplication) {
  const logger = new Logger('Preflight');
  const dataSource = app.get(DataSource);
  const isProd = (app.get(ConfigService).get<string>('NODE_ENV') || 'development') === 'production';

  try {
    if (!dataSource.isInitialized) {
      await dataSource.initialize();
    }
    await dataSource.query('SELECT 1');
    logger.log('✓ 数据库连接正常');
  } catch (err) {
    logger.error(`✗ 数据库连接失败: ${(err as Error).message}`);
    if (isProd) {
      // 生产环境依赖缺失直接退出，交给编排器重启/告警
      throw err;
    }
    logger.warn('开发环境继续执行（TypeORM 会在后台自动重连）');
  }
}

/**
 * 注册进程信号，保证优雅关闭（等待在途请求完成）
 */
function registerShutdownHooks(app: INestApplication) {
  const logger = new Logger('Shutdown');
  const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
  signals.forEach((sig) => {
    process.on(sig, async () => {
      logger.log(`收到 ${sig}，正在关闭服务...`);
      await app.close();
      logger.log('服务已安全退出');
      process.exit(0);
    });
  });
}

/**
 * 启动应用主函数
 */
async function bootstrap() {
  // 创建 NestJS 应用实例，启用 CORS 以支持前端跨域请求
  const app = await NestFactory.create(AppModule, {
    cors: {
      origin: true,
      credentials: true,
    },
    // 缓冲启动期的日志，等 logger 配置完成再输出，避免早期日志丢失
    bufferLogs: true,
    logger: ['error', 'warn', 'log', 'debug'],
  });

  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  // 设置全局 API 前缀
  app.setGlobalPrefix('api/v1');

  // 安全中间件：设置 HTTP 安全响应头
  app.use(helmet());

  // 全局请求参数校验管道
  // whitelist: 自动剔除 DTO 未定义的字段
  // transform: 自动将请求参数转换为 DTO 类型
  // forbidNonWhitelisted: 遇到未定义字段时抛出错误
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // 全局异常过滤器：统一错误响应格式
  app.useGlobalFilters(new HttpExceptionFilter());

  // 全局响应拦截器：统一成功响应格式
  app.useGlobalInterceptors(new TransformInterceptor());

  // 全局日志拦截器：记录请求耗时与 traceId
  app.useGlobalInterceptors(new LoggingInterceptor());

  // 配置 Swagger API 文档
  const swaggerConfig = new DocumentBuilder()
    .setTitle('法律文书AI平台 API')
    .setDescription('法律文书自助生成平台后端接口文档')
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: '请输入 JWT Token',
      },
      'JWT',
    )
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  // 启动前依赖预检（开发环境容忍失败，生产环境失败即退出）
  await preflightCheck(app);

  // 注册优雅关闭钩子
  registerShutdownHooks(app);

  // 启动 HTTP 服务
  const port = configService.get<number>('API_PORT', 3001);
  await app.listen(port);
  app.enableShutdownHooks();

  logger.log('========================================');
  logger.log('  法律文书自助生成平台 - API 服务');
  logger.log(`  环境: ${configService.get<string>('NODE_ENV', 'development')}`);
  logger.log(`  接口: http://localhost:${port}/api/v1`);
  logger.log(`  文档: http://localhost:${port}/api/docs`);
  logger.log('========================================');
}

// 启动应用并捕获未处理异常
bootstrap().catch((err) => {
  console.error('应用启动失败:', err);
  process.exit(1);
});
