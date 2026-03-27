import {
  Body,
  Controller,
  NotFoundException,
  Post,
} from '@nestjs/common';
import { QueueService } from './queue.service';

/**
 * Dev-only routes to enqueue a sample job. Disabled in production unless
 * QUEUE_TEST_ROUTES=true.
 */
@Controller('queue')
export class QueueTestController {
  constructor(private readonly queueService: QueueService) {}

  @Post('test/facebook')
  async testFacebook(@Body() body?: Record<string, unknown>) {
    this.ensureAllowed();
    return this.queueService.addFacebookJob(body ?? { source: 'queue-test' });
  }

  @Post('test/tiktok')
  async testTiktok(@Body() body?: Record<string, unknown>) {
    this.ensureAllowed();
    return this.queueService.addTikTokJob(body ?? { source: 'queue-test' });
  }

  private ensureAllowed() {
    const allowProd =
      process.env.QUEUE_TEST_ROUTES === 'true' ||
      process.env.QUEUE_TEST_ROUTES === '1';
    if (process.env.NODE_ENV === 'production' && !allowProd) {
      throw new NotFoundException();
    }
  }
}
