import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { join } from 'path';
import { DatabaseModule } from './common/database/database.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { CasesModule } from './modules/cases/cases.module';
import { LawsModule } from './modules/laws/laws.module';
import { GenerationsModule } from './modules/generations/generations.module';
import { AiModule } from './modules/ai/ai.module';
import { SystemModule } from './modules/system/system.module';
import { ModelConfigModule } from './modules/model-config/model-config.module';
import { configuration } from './config/configuration';
import { validationSchema } from './config/validation';

/**
 * 应用根模块
 * 聚合所有功能模块、配置模块与数据库模块
 * 原 PrismaModule 已替换为 DatabaseModule（TypeORM）
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // 显式加载 apps/api/.env（NestJS 默认只加载 cwd 根目录的 .env）
      envFilePath: [join(process.cwd(), '.env'), join(process.cwd(), '.env.local')],
      // 启动即校验环境变量，缺失/非法配置在 bootstrap 前就抛出清晰错误
      validationSchema,
      validationOptions: {
        allowUnknown: true,
        abortEarly: false,
      },
      load: [configuration],
    }),
    DatabaseModule,
    UsersModule,
    AuthModule,
    DocumentsModule,
    CasesModule,
    LawsModule,
    GenerationsModule,
    AiModule,
    SystemModule,
    ModelConfigModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
