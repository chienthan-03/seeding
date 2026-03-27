import { BullModule } from '@nestjs/bullmq';
import { DynamicModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { buildBullConnection } from './bull-redis.config';
import { NoopQueueService } from './noop-queue.service';
import { FacebookProcessor } from './processors/facebook.processor';
import { TikTokProcessor } from './processors/tiktok.processor';
import { isQueueEnabled } from './queue-enabled.util';
import { QueueService } from './queue.service';
import { QueueTestController } from './queue-test.controller';
import { WorkersModule } from '../workers/workers.module';

@Module({})
export class QueueModule {
  static register(): DynamicModule {
    if (!isQueueEnabled()) {
      return {
        module: QueueModule,
        global: true,
        controllers: [QueueTestController],
        providers: [{ provide: QueueService, useClass: NoopQueueService }],
        exports: [QueueService],
      };
    }

    return {
      module: QueueModule,
      global: true,
      controllers: [QueueTestController],
      imports: [
        BullModule.forRootAsync({
          imports: [ConfigModule],
          useFactory: (config: ConfigService) => ({
            connection: buildBullConnection(config),
          }),
          inject: [ConfigService],
        }),
        BullModule.registerQueue({ name: 'facebook' }, { name: 'tiktok' }),
        WorkersModule,
      ],
      providers: [QueueService, FacebookProcessor, TikTokProcessor],
      exports: [QueueService],
    };
  }
}
