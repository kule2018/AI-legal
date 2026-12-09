/**
 * 文书列表查询 DTO
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class QueryDocumentDto extends PaginationDto {
  @ApiPropertyOptional({ description: '纠纷类型', example: '劳动争议' })
  @IsOptional()
  @IsString({ message: '纠纷类型必须为字符串' })
  dispute_type?: string;

  @ApiPropertyOptional({ description: '文书类型', example: '民事起诉状' })
  @IsOptional()
  @IsString({ message: '文书类型必须为字符串' })
  doc_type?: string;

  @ApiPropertyOptional({ description: '文书状态', example: 'draft' })
  @IsOptional()
  @IsString({ message: '文书状态必须为字符串' })
  status?: string;
}
