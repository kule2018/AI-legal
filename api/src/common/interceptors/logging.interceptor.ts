/**
 * 请求日志拦截器
 * 记录每个 HTTP 请求的方法、路径、耗时与状态码，便于问题排查
 */
import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  /**
   * 拦截请求并记录日志
   * @param context 执行上下文
   * @param next 调用句柄
   * @returns 原始响应流
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, originalUrl, ip } = request;
    const userAgent = request.get('user-agent') || 'unknown';
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          const response = context.switchToHttp().getResponse();
          const statusCode = response.statusCode;
          this.logger.log(`${method} ${originalUrl} ${statusCode} ${duration}ms - ${ip} - ${userAgent}`);
        },
        error: (err) => {
          const duration = Date.now() - startTime;
          const statusCode = err.status || 500;
          this.logger.warn(`${method} ${originalUrl} ${statusCode} ${duration}ms - ${ip} - ${err.message}`);
        },
      }),
    );
  }
}
