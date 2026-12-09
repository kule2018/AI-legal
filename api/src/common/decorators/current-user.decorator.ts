/**
 * 当前用户装饰器
 * 从 JWT 认证后的请求对象中提取当前登录用户信息
 */
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../../modules/users/entities/user.entity';

/**
 * CurrentUser 装饰器
 * 使用方式：@CurrentUser() user: User
 * 返回请求对象中的 user 字段（由 JwtStrategy 注入）
 */
export const CurrentUser = createParamDecorator(
  (data: keyof User | undefined, ctx: ExecutionContext): User | User[keyof User] => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as User;

    if (!user) {
      return undefined as any;
    }

    // 如果传入具体字段名，则返回该字段值
    return data ? user[data] : user;
  },
);
