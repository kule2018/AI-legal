/**
 * 全局 HTTP 异常过滤器
 * 统一错误响应格式，隐藏敏感堆栈信息
 */
import { ExceptionFilter, Catch, ArgumentsHost, HttpException, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * 标准错误响应结构
 */
interface ErrorResponse {
  code: number;
  message: string;
  data: null;
  path: string;
  timestamp: string;
}

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  /**
   * 捕获 HttpException 并构造统一错误响应
   * @param exception 异常对象
   * @param host 执行上下文主机
   */
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    // 提取异常中的错误信息
    const exceptionResponse = exception.getResponse();
    let message: string;

    if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
    } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      const res = exceptionResponse as any;
      message = Array.isArray(res.message) ? res.message.join('; ') : res.message || '请求处理失败';
    } else {
      message = '请求处理失败';
    }

    const errorResponse: ErrorResponse = {
      code: status,
      message,
      data: null,
      path: request.originalUrl,
      timestamp: new Date().toISOString(),
    };

    // 记录错误日志，开发环境可附加堆栈
    if (status >= 500) {
      this.logger.error(`${request.method} ${request.originalUrl} ${status}: ${message}`, exception.stack);
    }

    response.status(status).json(errorResponse);
  }
}
