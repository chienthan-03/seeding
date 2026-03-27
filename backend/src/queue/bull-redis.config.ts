import { ConfigService } from '@nestjs/config';
import type { ConnectionOptions } from 'bullmq';

export const buildBullConnection = (
  config: ConfigService,
): ConnectionOptions => {
  const url = config.get<string>('REDIS_URL');
  if (url) {
    return { url };
  }
  return {
    host: config.get<string>('REDIS_HOST', 'localhost'),
    port: Number(config.get<string>('REDIS_PORT', '6379')),
  };
};
