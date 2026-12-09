import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Put,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { ModelConfigService } from './model-config.service';
import { CreateModelConfigDto } from './dto/create-model-config.dto';
import { UpdateModelConfigDto } from './dto/update-model-config.dto';
import { QueryModelConfigDto } from './dto/query-model-config.dto';
import { JwtAuthGuard } from '../../common/guards/auth.guard';

@ApiTags('AI模型配置')
@ApiBearerAuth('JWT')
@Controller('model-configs')
@UseGuards(JwtAuthGuard)
export class ModelConfigController {
  constructor(private readonly service: ModelConfigService) {}

  @Post()
  @ApiOperation({ summary: '新增模型配置' })
  create(@Body() dto: CreateModelConfigDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: '查询模型配置列表（API Key 脱敏）' })
  findAll(@Query() query: QueryModelConfigDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '查询单个模型配置' })
  @ApiParam({ name: 'id', example: 1 })
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新模型配置' })
  @ApiParam({ name: 'id', example: 1 })
  update(@Param('id') id: string, @Body() dto: UpdateModelConfigDto) {
    return this.service.update(+id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除模型配置' })
  @ApiParam({ name: 'id', example: 1 })
  remove(@Param('id') id: string) {
    return this.service.remove(+id);
  }
}
