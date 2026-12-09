/**
 * Axios 统一封装
 * 配置基础 URL、请求拦截器（注入 Token）、响应拦截器（统一错误处理）
 */
import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { ElMessage } from 'element-plus';
import { useUserStore } from '../stores/user';

// 创建 Axios 实例
const apiClient = axios.create({
  baseURL: '/api/v1',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器：在请求头中注入 JWT Token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const userStore = useUserStore();
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// 响应拦截器：统一处理成功与错误响应
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    const { data } = response;
    // 透传原始对象，兼容 { code, message, data } 包装与裸数据两种返回
    return data;
  },
  (error: AxiosError) => {
    const responseData = error.response?.data as any;
    const message = responseData?.message || error.message || '网络请求失败';
    ElMessage.error(message);

    // Token 失效时自动跳转到登录页
    if (error.response?.status === 401) {
      const userStore = useUserStore();
      userStore.logout();
      window.location.href = '/login';
    }

    return Promise.reject(error);
  },
);

export default apiClient;
