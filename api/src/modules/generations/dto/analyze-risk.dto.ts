import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsObject, IsString } from 'class-validator';

export class AnalyzeRiskDto {
  @ApiProperty({ description: '案情要素对象' })
  @IsObject()
  facts: Record<string, any>;

  @ApiProperty({ description: '可选文书正文', required: false })
  @IsOptional()
  @IsString()
  document?: string;
}
