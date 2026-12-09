/**
 * JWT 认证守卫
 * 基于 @nestjs/passport 的 passport-jwt 策略
 * 校验请求头中的 Bearer Token 是否有效
 */
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JwtAuthGuard
 * 在 Controller 或方法上使用 @UseGuards(JwtAuthGuard) 即可启用 JWT 认证
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
