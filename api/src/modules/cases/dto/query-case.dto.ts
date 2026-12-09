/**
 * 案例检索查询 DTO
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class QueryCaseDto extends PaginationDto {
  @ApiPropertyOptional({ description: '纠纷类型', example: '劳动争议' })
  @IsOptional()
  @IsString({ message: '纠纷类型必须为字符串' })
  dispute_type?: string;

  @ApiPropertyOptional({ description: '审理法院', example: '北京市朝阳区人民法院' })
  @IsOptional()
  @IsString({ message: '法院名称必须为字符串' })
  court?: string;
}
