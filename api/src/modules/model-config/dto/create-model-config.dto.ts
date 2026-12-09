import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsIn, IsInt, IsObject } from 'class-validator';

export class CreateModelConfigDto {
  @ApiProperty({ description: '配置名称', example: 'OpenAI-主力' })
  @IsString()
  name: string;

  @ApiProperty({ description: '供应商', example: 'openai' })
  @IsString()
  provider: string;

  @ApiProperty({ description: '模型类型', enum: ['chat', 'embedding'], example: 'chat' })
  @IsIn(['chat', 'embedding'])
  type: 'chat' | 'embedding';

  @ApiProperty({ description: '模型标识', example: 'gpt-4o' })
  @IsString()
  model: string;

  @ApiProperty({ description: '接口地址（OpenAI 兼容）', required: false })
  @IsOptional()
  @IsString()
  baseUrl?: string;

  @ApiProperty({ description: 'API Key（提交后加密存储，返回时脱敏）', required: false })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiProperty({ description: '附加参数', required: false })
  @IsOptional()
  @IsObject()
  extra?: Record<string, any>;

  @ApiProperty({ description: '是否启用', required: false, default: true })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiProperty({ description: '排序权重', required: false, default: 0 })
  @IsOptional()
  @IsInt()
  sortOrder?: number;
}
