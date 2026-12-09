/**
 * 统一响应格式拦截器
 * 将所有 Controller 返回的数据包装为 { code, message, data, meta } 结构
 */
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * 标准成功响应结构
 */
export interface SuccessResponse<T> {
  code: number;
  message: string;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, SuccessResponse<T>> {
  /**
   * 拦截响应并包装统一格式
   * @param context 执行上下文
   * @param next 调用句柄
   * @returns 包装后的响应流
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<SuccessResponse<T>> {
    return next.handle().pipe(
      map((rawResponse) => {
        // 如果 Controller 已经返回了完整结构，则直接透传
        if (rawResponse && typeof rawResponse === 'object' && 'code' in rawResponse && 'data' in rawResponse) {
          return rawResponse as SuccessResponse<T>;
        }

        // 从响应对象中尝试提取分页元数据（由 Service 返回 { data, total, page, limit } 时）
        if (
          rawResponse &&
          typeof rawResponse === 'object' &&
          'data' in rawResponse &&
          'total' in rawResponse &&
          'page' in rawResponse &&
          'limit' in rawResponse
        ) {
          const { data, total, page, limit } = rawResponse as any;
          return {
            code: 200,
            message: '操作成功',
            data,
            meta: { total, page, limit },
          };
        }

        // 普通数据直接包装
        return {
          code: 200,
          message: '操作成功',
          data: rawResponse,
        };
      }),
    );
  }
}
