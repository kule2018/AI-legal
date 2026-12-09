/**
 * 用户管理控制器
 * 提供用户列表查询、详情查看等接口
 */
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { QueryUserDto } from './dto/query-user.dto';
import { JwtAuthGuard } from '../../common/guards/auth.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

@ApiTags('用户管理')
@ApiBearerAuth('JWT')
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * 分页查询用户列表
   * @param query 查询参数
   * @returns 用户分页数据
   */
  @Get()
  @Permissions('admin.user.read')
  @ApiOperation({ summary: '查询用户列表' })
  async findAll(@Query() query: QueryUserDto) {
    return this.usersService.findAll(query);
  }

  /**
   * 根据 ID 查询用户详情
   * @param id 用户 ID
   * @returns 用户信息
   */
  @Get(':id')
  @Permissions('admin.user.read')
  @ApiOperation({ summary: '查询用户详情' })
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(Number(id));
  }
}
