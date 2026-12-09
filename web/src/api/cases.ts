/**
 * 案例检索相关 API
 */
import apiClient from './index';

export interface QueryCaseParams {
  page?: number;
  limit?: number;
  keyword?: string;
  dispute_type?: string;
  court?: string;
}

export interface GenerateCasePayload {
  description: string;
}

/**
 * 搜索案例
 * @param params 查询参数
 * @returns 分页案例列表
 */
export function searchCases(params: QueryCaseParams) {
  return apiClient.get('/cases', { params });
}

/**
 * AI 生成案例
 * @param payload 生成描述
 * @returns 生成的案例
 */
export function generateCase(payload: GenerateCasePayload) {
  return apiClient.post('/cases/generate', payload);
}

/**
 * 查询案例详情
 * @param id 案例 ID
 * @returns 案例详情
 */
export function getCaseDetail(id: string) {
  return apiClient.get(`/cases/${id}`);
}

/**
 * 推荐相似案例
 * @param disputeType 纠纷类型
 * @returns 案例列表
 */
export function recommendCases(disputeType: string) {
  return apiClient.get(`/cases/recommend/${encodeURIComponent(disputeType)}`);
}
