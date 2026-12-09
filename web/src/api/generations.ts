/**
 * 文书生成流程相关 API
 */
import apiClient from './index';

export interface ExtractFactsParams {
  dispute_type: string;
  facts: string;
  claims: string;
}

export interface ConfirmFactsParams {
  dispute_type: string;
  plaintiff: string;
  defendant: string;
  incident_time?: string;
  facts: string;
  claims: string;
  evidence?: string[];
  applicable_laws?: string[];
}

export interface GenerateDocumentParams extends ConfirmFactsParams {
  doc_type: string;
  title: string;
  content?: string;
}

/**
 * 第一步：提取案情要素
 * @param params 案情描述
 * @returns 结构化案情要素
 */
export function extractFacts(params: ExtractFactsParams) {
  return apiClient.post('/generations/extract-facts', params);
}

/**
 * 第二步：确认案情并获取推荐
 * @param params 确认后的案情要素
 * @returns 推荐案例与法条
 */
export function confirmFacts(params: ConfirmFactsParams) {
  return apiClient.post('/generations/confirm-facts', params);
}

/**
 * 第三步：生成法律文书
 * @param params 生成参数
 * @returns 生成结果
 */
export function generateDocument(params: GenerateDocumentParams) {
  return apiClient.post('/generations/generate', params);
}

/**
 * 查询生成历史
 * @param params 分页参数
 * @returns 历史记录列表
 */
export function getHistory(params: { page?: number; limit?: number }) {
  return apiClient.get('/generations/history', { params });
}
