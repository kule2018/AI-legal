import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString, IsBoolean, IsIn, IsInt, IsObject } from 'class-validator';
import { CreateModelConfigDto } from './create-model-config.dto';

export class UpdateModelConfigDto extends PartialType(CreateModelConfigDto) {
  @ApiProperty({
    description: 'API Key（仅传非空值时更新；传空字符串表示清空）',
    required: false,
  })
  @IsOptional()
  @IsString()
  apiKey?: string;
}
