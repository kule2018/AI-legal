/**
 * 权限装饰器
 * 用于标记 Controller 方法所需的权限编码
 */
import { SetMetadata } from '@nestjs/common';

/**
 * 权限元数据键名
 */
export const PERMISSIONS_KEY = 'permissions';

/**
 * Permissions 装饰器
 * 使用方式：@Permissions('document.create', 'document.read')
 * @param permissions 所需权限编码列表
 */
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);
