import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsIn } from 'class-validator';

export class QueryModelConfigDto {
  @ApiProperty({ description: '按类型筛选', enum: ['chat', 'embedding'], required: false })
  @IsOptional()
  @IsIn(['chat', 'embedding'])
  type?: 'chat' | 'embedding';

  @ApiProperty({ description: '按供应商筛选', required: false })
  @IsOptional()
  provider?: string;

  @ApiProperty({ description: '只看启用项', required: false })
  @IsOptional()
  enabled?: boolean;
}
