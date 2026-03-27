import { JobType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { JobConfigDto } from './job-config.dto';

export class CreateJobDto {
  @IsString()
  accountId: string;

  @IsEnum(JobType)
  type: JobType;

  @IsOptional()
  @IsString()
  targetUrl?: string;

  @IsOptional()
  @IsString()
  targetId?: string;

  @IsOptional()
  @IsBoolean()
  useAI?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  templateIds?: string[];

  @IsOptional()
  @IsString()
  aiPrompt?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  scheduledFor?: Date;

  @ValidateNested()
  @Type(() => JobConfigDto)
  config: JobConfigDto;
}
