/**
 * 文书管理控制器
 * 提供文书的增删改查接口
 */
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { QueryDocumentDto } from './dto/query-document.dto';
import { JwtAuthGuard } from '../../common/guards/auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('文书管理')
@ApiBearerAuth('JWT')
@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  /**
   * 创建文书
   * @param dto 文书数据
   * @param user 当前用户
   * @returns 创建的文书
   */
  @Post()
  @ApiOperation({ summary: '创建文书草稿' })
  create(@Body() dto: CreateDocumentDto, @CurrentUser() user: User) {
    return this.documentsService.create(dto, user.id);
  }

  /**
   * 查询当前用户文书列表
   * @param query 查询参数
   * @param user 当前用户
   * @returns 分页列表
   */
  @Get()
  @ApiOperation({ summary: '查询文书列表' })
  findAll(@Query() query: QueryDocumentDto, @CurrentUser() user: User) {
    return this.documentsService.findAll(query, user);
  }

  /**
   * 查询文书详情
   * @param id 文书 ID
   * @param user 当前用户
   * @returns 文书详情
   */
  @Get(':id')
  @ApiOperation({ summary: '查询文书详情' })
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.documentsService.findOne(id, user);
  }

  /**
   * 更新文书
   * @param id 文书 ID
   * @param dto 更新数据
   * @param user 当前用户
   * @returns 更新后的文书
   */
  @Patch(':id')
  @ApiOperation({ summary: '更新文书' })
  update(@Param('id') id: string, @Body() dto: UpdateDocumentDto, @CurrentUser() user: User) {
    return this.documentsService.update(id, dto, user);
  }

  /**
   * 删除文书
   * @param id 文书 ID
   * @param user 当前用户
   * @returns 删除结果
   */
  @Delete(':id')
  @ApiOperation({ summary: '删除文书' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.documentsService.remove(id, user);
  }
}
