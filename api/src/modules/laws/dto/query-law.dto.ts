/**
 * 法规查询 DTO
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class QueryLawDto extends PaginationDto {
  @ApiPropertyOptional({ description: '法规类别', example: '劳动法' })
  @IsOptional()
  @IsString({ message: '法规类别必须为字符串' })
  category?: string;

  @ApiPropertyOptional({ description: '关键词（标题/内容）', example: '劳动合同' })
  @IsOptional()
  @IsString({ message: '关键词必须为字符串' })
  keyword?: string;
}
