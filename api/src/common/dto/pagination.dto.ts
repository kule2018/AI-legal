/**
 * 通用分页查询 DTO
 * 所有列表查询请求可继承此类以获得统一分页参数
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, Min, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class PaginationDto {
  @ApiPropertyOptional({ description: '页码', default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page 必须是整数' })
  @Min(1, { message: 'page 不能小于 1' })
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页条数', default: 10, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit 必须是整数' })
  @Min(1, { message: 'limit 不能小于 1' })
  limit?: number = 10;

  @ApiPropertyOptional({ description: '关键词（用于标题/内容模糊搜索）' })
  @IsOptional()
  @IsString({ message: 'keyword 必须是字符串' })
  keyword?: string;

  @ApiPropertyOptional({ description: '排序方式', example: 'created_at_desc' })
  @IsOptional()
  @IsString({ message: 'sort 必须是字符串' })
  sort?: string;
}
