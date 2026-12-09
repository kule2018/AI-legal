/**
 * 创建用户请求 DTO
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, IsOptional, IsEnum, IsEmail } from 'class-validator';
import { UserRole } from '../../../common/enums/roles.enum';

export class CreateUserDto {
  @ApiProperty({ description: '用户名', example: 'zhangsan' })
  @IsString({ message: '用户名必须为字符串' })
  @IsNotEmpty({ message: '用户名不能为空' })
  @MaxLength(50, { message: '用户名长度不能超过50' })
  username: string;

  @ApiPropertyOptional({ description: '姓名', example: '张三' })
  @IsOptional()
  @IsString({ message: '姓名必须为字符串' })
  @MaxLength(100, { message: '姓名长度不能超过100' })
  name?: string;

  @ApiProperty({ description: '密码', example: '123456' })
  @IsString({ message: '密码必须为字符串' })
  @IsNotEmpty({ message: '密码不能为空' })
  password: string;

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
}
