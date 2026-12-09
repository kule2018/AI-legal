/**
 * 用户注册请求 DTO
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, IsOptional, IsEmail } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ description: '用户名', example: 'zhangsan' })
  @IsString({ message: '用户名必须为字符串' })
  @IsNotEmpty({ message: '用户名不能为空' })
  @MaxLength(100, { message: '用户名长度不能超过100' })
  username: string;

  @ApiProperty({ description: '密码', example: 'SecurePass123!' })
  @IsString({ message: '密码必须为字符串' })
  @IsNotEmpty({ message: '密码不能为空' })
  @MaxLength(100, { message: '密码长度不能超过100' })
  password: string;

  @ApiPropertyOptional({ description: '真实姓名', example: '张三' })
  @IsOptional()
  @IsString({ message: '姓名必须为字符串' })
  @MaxLength(100, { message: '姓名长度不能超过100' })
  name?: string;

  @ApiPropertyOptional({ description: '电子邮箱', example: 'zhangsan@example.com' })
  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string;
}
