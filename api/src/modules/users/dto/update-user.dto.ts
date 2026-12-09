/**
 * 更新用户请求 DTO
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength, IsEnum, IsEmail } from 'class-validator';
import { UserRole } from '../../../common/enums/roles.enum';

export class UpdateUserDto {
  @ApiPropertyOptional({ description: '姓名', example: '张三' })
  @IsOptional()
  @IsString({ message: '姓名必须为字符串' })
  @MaxLength(100, { message: '姓名长度不能超过100' })
  name?: string;

  @ApiPropertyOptional({ description: '密码', example: '123456' })
  @IsOptional()
  @IsString({ message: '密码必须为字符串' })
  password?: string;

  @ApiPropertyOptional({ description: '邮箱', example: 'zhangsan@example.com' })
  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string;

  @ApiPropertyOptional({ description: '角色', enum: UserRole, example: UserRole.user })
  @IsOptional()
  @IsEnum(UserRole, { message: '角色不合法' })
  role?: UserRole;

  @ApiPropertyOptional({ description: '权限编码列表', type: [String] })
  @IsOptional()
  permissions?: string[];

  @ApiPropertyOptional({ description: '账号是否启用', example: true })
  @IsOptional()
  isActive?: boolean;
}
