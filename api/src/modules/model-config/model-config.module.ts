import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModelConfig } from './entities/model-config.entity';
import { ModelConfigService } from './model-config.service';
import { ModelConfigController } from './model-config.controller';

/**
 * AI 模型配置管理模块
 */
@Module({
  imports: [TypeOrmModule.forFeature([ModelConfig])],
  controllers: [ModelConfigController],
  providers: [ModelConfigService],
  exports: [ModelConfigService],
})
export class ModelConfigModule {}
