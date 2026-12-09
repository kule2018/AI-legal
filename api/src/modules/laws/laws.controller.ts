/**
 * 法规查询控制器
 */
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { LawsService } from './laws.service';
import { QueryLawDto } from './dto/query-law.dto';

@ApiTags('法规查询')
@Controller('laws')
export class LawsController {
  constructor(private readonly lawsService: LawsService) {}

  /**
   * 搜索法规
   * @param query 查询参数
   * @returns 分页法规列表
   */
  @Get()
  @ApiOperation({ summary: '搜索法规' })
  findAll(@Query() query: QueryLawDto) {
    return this.lawsService.findAll(query);
  }

  /**
   * 法规详情
   * @param id 法规 ID
   * @returns 法规详情
   */
  @Get(':id')
  @ApiOperation({ summary: '法规详情' })
  findOne(@Param('id') id: string) {
    return this.lawsService.findOne(id);
  }

  /**
   * 推荐相关法条
   * @param keyword 关键词
   * @returns 法条列表
   */
  @Get('recommend/:keyword')
  @ApiOperation({ summary: '推荐相关法条' })
  recommend(@Param('keyword') keyword: string) {
    return this.lawsService.recommend(keyword, 5);
  }
}
