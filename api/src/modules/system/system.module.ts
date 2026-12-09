import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemService } from './system.service';
import { SystemConfig } from './entities/system-config.entity';

/**
 * 系统模块
 * 提供系统配置管理相关的服务与数据访问
 */
@Module({
  imports: [TypeOrmModule.forFeature([SystemConfig])],
  providers: [SystemService],
  exports: [SystemService],
})
export class SystemModule {}
