/**
 * 案例检索控制器
 */
import { Controller, Get, Post, Param, Query, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CasesService } from './cases.service';
import { QueryCaseDto } from './dto/query-case.dto';
import { GenerateCaseDto } from './dto/generate-case.dto';

@ApiTags('案例检索')
@Controller('cases')
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  /**
   * 搜索案例列表
   * @param query 查询参数
   * @returns 分页案例列表
   */
  @Get()
  @ApiOperation({ summary: '搜索案例' })
  findAll(@Query() query: QueryCaseDto) {
    return this.casesService.findAll(query);
  }

  /**
   * AI 生成案例
   * @param dto 案例描述
   * @returns 生成的案例
   */
  @Post('generate')
  @ApiOperation({ summary: 'AI 生成案例' })
  generate(@Body() dto: GenerateCaseDto) {
    return this.casesService.generate(dto);
  }

  /**
   * 查询案例详情
   * @param id 案例 ID
   * @returns 案例详情
   */
  @Get(':id')
  @ApiOperation({ summary: '案例详情' })
  findOne(@Param('id') id: string) {
    return this.casesService.findOne(id);
  }

  /**
   * 根据纠纷类型推荐案例
   * @param disputeType 纠纷类型
   * @returns 推荐案例列表
   */
  @Get('recommend/:disputeType')
  @ApiOperation({ summary: '推荐相似案例' })
  recommend(@Param('disputeType') disputeType: string) {
    return this.casesService.recommend(disputeType, 5);
  }
}
