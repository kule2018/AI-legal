/**
 * 基于角色的权限守卫
 * 校验当前用户是否拥有访问接口所需的权限
 * 简化实现：仅校验用户角色，admin 拥有所有权限，user 仅拥有普通权限
 */
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../common/enums/roles.enum';
import { User } from '../../modules/users/entities/user.entity';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  /**
   * 判断是否允许当前请求访问
   * @param context 执行上下文
   * @returns true 表示允许访问，false 表示拒绝
   */
  canActivate(context: ExecutionContext): boolean {
    // 从方法级和类级元数据中获取所需权限
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // 未标注权限要求则放行
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as User;

    if (!user) {
      throw new ForbiddenException('未获取到用户信息');
    }

    // 管理员拥有所有权限
    if (user.role === UserRole.admin) {
      return true;
    }

    // 普通用户仅允许访问不需要 admin 权限的接口
    // 若权限编码以 admin. 开头则拒绝
    const hasAdminPermission = requiredPermissions.some((p) => p.startsWith('admin.'));
    if (hasAdminPermission) {
      throw new ForbiddenException('您没有权限执行此操作');
    }

    return true;
  }
}
