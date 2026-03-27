import { JobStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class JobQueryDto {
  @IsOptional()
  @IsEnum(JobStatus)
  status?: JobStatus;

  @IsOptional()
  @IsString()
  accountId?: string;
}
