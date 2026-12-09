/**
 * 文书管理相关 API
 */
import apiClient from './index';

export interface CreateDocumentParams {
  title: string;
  dispute_type: string;
  summary: string;
  facts: string;
  claims: string;
  doc_type: string;
  content?: string;
}

/**
 * 查询文书列表
 * @param params 查询参数
 * @returns 分页文书列表
 */
export function getDocuments(params: any) {
  return apiClient.get('/documents', { params });
}

/**
 * 查询文书详情
 * @param id 文书 ID
 * @returns 文书详情
 */
export function getDocumentDetail(id: string) {
  return apiClient.get(`/documents/${id}`);
}

/**
 * 更新文书
 * @param id 文书 ID
 * @param params 更新参数
 * @returns 更新结果
 */
export function updateDocument(id: string, params: Partial<CreateDocumentParams>) {
  return apiClient.patch(`/documents/${id}`, params);
}

/**
 * 删除文书
 * @param id 文书 ID
 * @returns 删除结果
 */
export function deleteDocument(id: string) {
  return apiClient.delete(`/documents/${id}`);
}
