import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GenerationsService } from './generations.service';
import { GenerationsController } from './generations.controller';
import { DocumentGeneration } from './entities/document-generation.entity';
import { AiModule } from '../ai/ai.module';

/**
 * 文书生成模块
 */
@Module({
  imports: [TypeOrmModule.forFeature([DocumentGeneration]), AiModule],
  controllers: [GenerationsController],
  providers: [GenerationsService],
  exports: [GenerationsService],
})
export class GenerationsModule {}
