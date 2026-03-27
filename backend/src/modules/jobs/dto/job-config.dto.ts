import { Type } from 'class-transformer';
import { IsNumber, IsObject, IsOptional, Min } from 'class-validator';

export class JobConfigDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  delayMin?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  delayMax?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  maxComments?: number;

  @IsOptional()
  @IsObject()
  filters?: Record<string, unknown>;
}
