/**
 * 法规查询相关 API
 */
import apiClient from './index';

export interface QueryLawParams {
  page?: number;
  limit?: number;
  keyword?: string;
  category?: string;
}

/**
 * 搜索法规
 * @param params 查询参数
 * @returns 分页法规列表
 */
export function searchLaws(params: QueryLawParams) {
  return apiClient.get('/laws', { params });
}

/**
 * 查询法规详情
 * @param id 法规 ID
 * @returns 法规详情
 */
export function getLawDetail(id: string) {
  return apiClient.get(`/laws/${id}`);
}

/**
 * 推荐相关法条
 * @param keyword 关键词
 * @returns 法条列表
 */
export function recommendLaws(keyword: string) {
  return apiClient.get(`/laws/recommend/${encodeURIComponent(keyword)}`);
}
