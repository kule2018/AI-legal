import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

/**
 * AI 生成案例 DTO
 */
export class GenerateCaseDto {
  @ApiProperty({ description: '案例关键词或案情描述', example: '公司违法解除劳动合同经济补偿' })
  @IsNotEmpty({ message: '描述不能为空' })
  @IsString({ message: '描述必须为字符串' })
  description: string;
}
