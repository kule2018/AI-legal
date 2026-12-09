/**
 * 文书生成流程控制器
 * 提供案情提取、案情确认、文书生成、历史记录查询等接口
 */
import { Controller, Post, Body, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { GenerationsService } from './generations.service';
import { ExtractFactsDto } from './dto/extract-facts.dto';
import { ConfirmFactsDto } from './dto/confirm-facts.dto';
import { GenerateDocumentDto } from './dto/generate-document.dto';
import { AnalyzeRiskDto } from './dto/analyze-risk.dto';
import { JwtAuthGuard } from '../../common/guards/auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('文书生成')
@ApiBearerAuth('JWT')
@Controller('generations')
@UseGuards(JwtAuthGuard)
export class GenerationsController {
  constructor(private readonly generationsService: GenerationsService) {}

  /**
   * 第一步：提取案情要素
   * @param dto 案情描述
   * @returns 结构化案情要素
   */
  @Post('extract-facts')
  @ApiOperation({ summary: '提取案情要素' })
  extractFacts(@Body() dto: ExtractFactsDto) {
    return this.generationsService.extractFacts(dto);
  }

  /**
   * 第二步：确认案情并获取推荐案例/法条
   * @param dto 确认后的案情要素
   * @returns 案情确认结果
   */
  @Post('confirm-facts')
  @ApiOperation({ summary: '确认案情并获取推荐' })
  confirmFacts(@Body() dto: ConfirmFactsDto) {
    return this.generationsService.confirmFacts(dto);
  }

  /**
   * 第三步：生成法律文书
   * @param dto 生成参数
   * @param user 当前用户
   * @returns 生成结果
   */
  @Post('generate')
  @ApiOperation({ summary: '生成法律文书' })
  generateDocument(@Body() dto: GenerateDocumentDto, @CurrentUser() user: User) {
    return this.generationsService.generateDocument(dto, user);
  }

  /**
   * 查询当前用户的生成历史
   * @param page 页码
   * @param limit 每页条数
   * @param user 当前用户
   * @returns 历史记录分页列表
   */
  @Get('history')
  @ApiOperation({ summary: '生成历史记录' })
  findHistory(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @CurrentUser() user: User,
  ) {
    return this.generationsService.findHistory(user, +page, +limit);
  }

  /**
   * 风险分析（RiskAnalyzerAgent）
   * @param dto 案情要素与可选文书正文
   * @returns 风险评分与改进建议
   */
  @Post('analyze-risk')
  @ApiOperation({ summary: '案情/文书风险分析' })
  analyzeRisk(@Body() dto: AnalyzeRiskDto) {
    return this.generationsService.analyzeRisk(dto.facts, dto.document);
  }
}
