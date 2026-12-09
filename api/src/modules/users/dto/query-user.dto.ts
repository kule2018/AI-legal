/**
 * 用户列表查询 DTO
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { UserRole, UserStatus } from '../../../common/enums/roles.enum';

export class QueryUserDto extends PaginationDto {
  @ApiPropertyOptional({ description: '用户角色', enum: UserRole })
  @IsOptional()
  @IsEnum(UserRole, { message: 'role 值不合法' })
  role?: UserRole;

  @ApiPropertyOptional({ description: '用户状态', enum: UserStatus })
  @IsOptional()
  @IsEnum(UserStatus, { message: 'status 值不合法' })
  status?: UserStatus;
}
