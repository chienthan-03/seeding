import { Platform } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateAccountDto {
  @IsEnum(Platform)
  platform: Platform;

  @IsString()
  username: string;

  @IsOptional()
  @IsString()
  displayName?: string;

  @IsObject()
  cookies: Record<string, unknown>;

  @IsOptional()
  @IsString()
  proxyId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  dailyLimit?: number;
}
