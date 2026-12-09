/**
 * 认证相关 API
 */
import apiClient from './index';

export interface LoginParams {
  username: string;
  password: string;
}

export interface RegisterParams {
  username: string;
  password: string;
  name?: string;
  email?: string;
}

/**
 * 用户登录
 * @param params 登录参数
 * @returns 登录成功响应
 */
export function login(params: LoginParams) {
  return apiClient.post('/auth/login', params);
}

/**
 * 用户注册
 * @param params 注册参数
 * @returns 注册成功响应
 */
export function register(params: RegisterParams) {
  return apiClient.post('/auth/register', params);
}

/**
 * 获取当前登录用户信息
 * @returns 用户信息
 */
export function getMe() {
  return apiClient.get('/auth/me');
}
