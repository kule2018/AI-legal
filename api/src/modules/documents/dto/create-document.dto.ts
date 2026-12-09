/**
 * 创建文书请求 DTO
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, IsOptional } from 'class-validator';

export class CreateDocumentDto {
  @ApiProperty({ description: '文档标题', example: '民事起诉状' })
  @IsString({ message: '标题必须为字符串' })
  @IsNotEmpty({ message: '标题不能为空' })
  @MaxLength(500, { message: '标题长度不能超过500' })
  title: string;

  @ApiProperty({ description: '纠纷类型', example: '劳动争议' })
  @IsString({ message: '纠纷类型必须为字符串' })
  @IsNotEmpty({ message: '纠纷类型不能为空' })
  @MaxLength(100, { message: '纠纷类型长度不能超过100' })
  dispute_type: string;

  @ApiProperty({ description: '案情摘要', example: '员工因公司拖欠工资提起劳动仲裁...' })
  @IsString({ message: '案情摘要必须为字符串' })
  @IsNotEmpty({ message: '案情摘要不能为空' })
  summary: string;

  @ApiProperty({ description: '完整案情描述' })
  @IsString({ message: '案情描述必须为字符串' })
  @IsNotEmpty({ message: '案情描述不能为空' })
  facts: string;

  @ApiProperty({ description: '用户诉求' })
  @IsString({ message: '诉求必须为字符串' })
  @IsNotEmpty({ message: '诉求不能为空' })
  claims: string;

  @ApiProperty({ description: '文书类型', example: '民事起诉状' })
  @IsString({ message: '文书类型必须为字符串' })
  @IsNotEmpty({ message: '文书类型不能为空' })
  doc_type: string;

  @ApiPropertyOptional({ description: '生成的文书正文（Markdown）' })
  @IsOptional()
  @IsString({ message: '文书正文必须为字符串' })
  content?: string;
}
