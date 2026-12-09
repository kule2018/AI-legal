/**
 * 案情确认请求 DTO
 * 用户确认或修正 AI 提取的案情要素
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';

export class ConfirmFactsDto {
  @ApiProperty({ description: '纠纷类型', example: '劳动争议' })
  @IsString({ message: '纠纷类型必须为字符串' })
  @IsNotEmpty({ message: '纠纷类型不能为空' })
  dispute_type: string;

  @ApiProperty({ description: '原告/申请人', example: '张三' })
  @IsString({ message: '原告姓名必须为字符串' })
  @IsNotEmpty({ message: '原告姓名不能为空' })
  plaintiff: string;

  @ApiProperty({ description: '被告/被申请人', example: '某某科技有限公司' })
  @IsString({ message: '被告姓名必须为字符串' })
  @IsNotEmpty({ message: '被告姓名不能为空' })
  defendant: string;

  @ApiProperty({ description: '事发时间', example: '2024-01-15' })
  @IsString({ message: '事发时间必须为字符串' })
  @IsOptional()
  incident_time?: string;

  @ApiProperty({ description: '案情事实摘要' })
  @IsString({ message: '案情摘要必须为字符串' })
  @IsNotEmpty({ message: '案情摘要不能为空' })
  facts: string;

  @ApiProperty({ description: '诉讼请求/主张' })
  @IsString({ message: '诉求必须为字符串' })
  @IsNotEmpty({ message: '诉求不能为空' })
  claims: string;

  @ApiProperty({ description: '证据清单', type: [String] })
  @IsArray({ message: '证据必须是数组' })
  @IsOptional()
  evidence?: string[];

  @ApiProperty({ description: '可能适用的法律', type: [String] })
  @IsArray({ message: '适用法律必须是数组' })
  @IsOptional()
  applicable_laws?: string[];
}
