import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CasesService } from './cases.service';
import { CasesController } from './cases.controller';
import { LegalCase } from './entities/legal-case.entity';
import { AiModule } from '../ai/ai.module';

/**
 * 案例检索模块
 */
@Module({
  imports: [TypeOrmModule.forFeature([LegalCase]), AiModule],
  controllers: [CasesController],
  providers: [CasesService],
  exports: [CasesService],
})
export class CasesModule {}
