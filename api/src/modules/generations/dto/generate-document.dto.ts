/**
 * 文书生成请求 DTO
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { ConfirmFactsDto } from './confirm-facts.dto';

export class GenerateDocumentDto extends ConfirmFactsDto {
  @ApiProperty({ description: '期望生成的文书类型', example: '民事起诉状' })
  @IsString({ message: '文书类型必须为字符串' })
  @IsNotEmpty({ message: '文书类型不能为空' })
  doc_type: string;

  @ApiProperty({ description: '文档标题', example: '张三诉某某科技有限公司民事起诉状' })
  @IsString({ message: '标题必须为字符串' })
  @IsNotEmpty({ message: '标题不能为空' })
  title: string;
}
