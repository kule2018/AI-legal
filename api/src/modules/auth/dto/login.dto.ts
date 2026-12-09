/**
 * 用户登录请求 DTO
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ description: '用户名', example: 'demo' })
  @IsString({ message: '用户名必须为字符串' })
  @IsNotEmpty({ message: '用户名不能为空' })
  @MaxLength(100, { message: '用户名长度不能超过100' })
  username: string;

  @ApiProperty({ description: '密码', example: 'demo123' })
  @IsString({ message: '密码必须为字符串' })
  @IsNotEmpty({ message: '密码不能为空' })
  @MaxLength(100, { message: '密码长度不能超过100' })
  password: string;
}
