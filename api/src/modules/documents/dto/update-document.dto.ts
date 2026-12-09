/**
 * 更新文书请求 DTO
 * 所有字段均为可选，仅更新传入的字段
 */
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength } from 'class-validator';

export class UpdateDocumentDto {
  @ApiPropertyOptional({ description: '文档标题' })
  @IsOptional()
  @IsString({ message: '标题必须为字符串' })
  @MaxLength(500, { message: '标题长度不能超过500' })
  title?: string;

  @ApiPropertyOptional({ description: '纠纷类型' })
  @IsOptional()
  @IsString({ message: '纠纷类型必须为字符串' })
  @MaxLength(100, { message: '纠纷类型长度不能超过100' })
  dispute_type?: string;

  @ApiPropertyOptional({ description: '案情摘要' })
  @IsOptional()
  @IsString({ message: '案情摘要必须为字符串' })
  summary?: string;

  @ApiPropertyOptional({ description: '完整案情描述' })
  @IsOptional()
  @IsString({ message: '案情描述必须为字符串' })
  facts?: string;

  @ApiPropertyOptional({ description: '用户诉求' })
  @IsOptional()
  @IsString({ message: '诉求必须为字符串' })
  claims?: string;

  @ApiPropertyOptional({ description: '文书类型', example: '民事起诉状' })
  @IsOptional()
  @IsString({ message: '文书类型必须为字符串' })
  doc_type?: string;

  @ApiPropertyOptional({ description: '文书状态', example: 'draft' })
  @IsOptional()
  @IsString({ message: '文书状态必须为字符串' })
  status?: string;

  @ApiPropertyOptional({ description: '生成的文书正文（Markdown）' })
  @IsOptional()
  @IsString({ message: '文书正文必须为字符串' })
  content?: string;
}
