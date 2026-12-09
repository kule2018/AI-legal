/**
 * 统一响应体 DTO
 * 用于 Swagger 文档描述标准成功响应结构
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PaginationMetaDto {
  @ApiProperty({ description: '总记录数' })
  total: number;

  @ApiProperty({ description: '当前页码' })
  page: number;

  @ApiProperty({ description: '每页条数' })
  limit: number;
}

export class SuccessResponseDto<T = any> {
  @ApiProperty({ description: '状态码', example: 200 })
  code: number;

  @ApiProperty({ description: '提示信息', example: '操作成功' })
  message: string;

  @ApiPropertyOptional({ description: '业务数据' })
  data?: T;

  @ApiPropertyOptional({ description: '分页元数据', type: () => PaginationMetaDto })
  meta?: PaginationMetaDto;
}
