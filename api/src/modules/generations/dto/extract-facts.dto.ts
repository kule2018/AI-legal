/**
 * 案情要素提取请求 DTO
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class ExtractFactsDto {
  @ApiProperty({ description: '纠纷类型', example: '劳动争议' })
  @IsString({ message: '纠纷类型必须为字符串' })
  @IsNotEmpty({ message: '纠纷类型不能为空' })
  @MaxLength(100, { message: '纠纷类型长度不能超过100' })
  dispute_type: string;

  @ApiProperty({ description: '完整案情描述' })
  @IsString({ message: '案情描述必须为字符串' })
  @IsNotEmpty({ message: '案情描述不能为空' })
  facts: string;

  @ApiProperty({ description: '用户诉求' })
  @IsString({ message: '诉求必须为字符串' })
  @IsNotEmpty({ message: '诉求不能为空' })
  claims: string;
}
