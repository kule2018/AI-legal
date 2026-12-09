import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LawsService } from './laws.service';
import { LawsController } from './laws.controller';
import { LawRegulation } from './entities/law-regulation.entity';

/**
 * 法规查询模块
 */
@Module({
  imports: [TypeOrmModule.forFeature([LawRegulation])],
  controllers: [LawsController],
  providers: [LawsService],
  exports: [LawsService],
})
export class LawsModule {}
