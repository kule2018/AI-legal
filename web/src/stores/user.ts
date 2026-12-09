/**
 * 用户状态管理（Pinia）
 * 存储当前登录用户信息与 JWT Token
 */
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export interface UserInfo {
  id: string;
  username: string;
  name?: string;
  email?: string;
  role: string;
}

export const useUserStore = defineStore('user', () => {
  // 从本地存储恢复 Token，避免刷新后丢失登录状态
  const token = ref<string>(localStorage.getItem('legaldoc_token') || '');
  const userInfo = ref<UserInfo | null>(null);

  // 是否已登录
  const isLoggedIn = computed(() => !!token.value);

  /**
   * 设置登录 Token 并持久化到本地存储
   * @param newToken JWT Token
   */
  function setToken(newToken: string) {
    token.value = newToken;
    localStorage.setItem('legaldoc_token', newToken);
  }

  /**
   * 设置当前用户信息
   * @param user 用户信息
   */
  function setUserInfo(user: UserInfo) {
    userInfo.value = user;
  }

  /**
   * 退出登录
   * 清除 Token 和用户信息
   */
  function logout() {
    token.value = '';
    userInfo.value = null;
    localStorage.removeItem('legaldoc_token');
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    setToken,
    setUserInfo,
    logout,
  };
});
