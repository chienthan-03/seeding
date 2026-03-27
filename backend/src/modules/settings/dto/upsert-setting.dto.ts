import { Prisma } from '@prisma/client';
import { IsDefined, IsOptional, IsString } from 'class-validator';

export class UpsertSettingDto {
  @IsDefined()
  value: Prisma.InputJsonValue;

  @IsOptional()
  @IsString()
  description?: string;
}
