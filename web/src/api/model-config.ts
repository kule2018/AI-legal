/**
 * AI 模型配置管理 API
 */
import apiClient from './index';

export interface ModelConfigItem {
  id: number;
  name: string;
  provider: string;
  type: 'chat' | 'embedding';
  model: string;
  baseUrl: string;
  apiKeyMasked: string | null;
  extra: Record<string, any> | null;
  enabled: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateModelConfigPayload {
  name: string;
  provider: string;
  type: 'chat' | 'embedding';
  model: string;
  baseUrl?: string;
  apiKey?: string;
  extra?: Record<string, any>;
  enabled?: boolean;
  sortOrder?: number;
}

export const modelConfigApi = {
  /** 列表查询 */
  list(params?: { type?: string; provider?: string; enabled?: boolean }) {
    return apiClient.get<ModelConfigItem[]>('/model-configs', { params });
  },
  /** 详情 */
  detail(id: number) {
    return apiClient.get<ModelConfigItem>(`/model-configs/${id}`);
  },
  /** 新增 */
  create(payload: CreateModelConfigPayload) {
    return apiClient.post<ModelConfigItem>('/model-configs', payload);
  },
  /** 更新 */
  update(id: number, payload: Partial<CreateModelConfigPayload>) {
    return apiClient.put<ModelConfigItem>(`/model-configs/${id}`, payload);
  },
  /** 删除 */
  remove(id: number) {
    return apiClient.delete(`/model-configs/${id}`);
  },
};
