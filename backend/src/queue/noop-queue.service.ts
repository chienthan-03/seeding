import { Injectable, Logger } from '@nestjs/common';
import type { Job, JobsOptions } from 'bullmq';

import type { PlatformQueueName } from './queue.service';

@Injectable()
export class NoopQueueService {
  private readonly logger = new Logger(NoopQueueService.name);

  async addFacebookJob(
    jobData: Record<string, unknown>,
    _options?: Pick<JobsOptions, 'jobId'>,
  ): Promise<Job> {
    this.logger.warn(
      'QUEUE_ENABLED=false: not enqueueing Facebook job. Start Redis and set QUEUE_ENABLED=true.',
    );
    return this.asNoopJob(jobData);
  }

  async addTikTokJob(
    jobData: Record<string, unknown>,
    _options?: Pick<JobsOptions, 'jobId'>,
  ): Promise<Job> {
    this.logger.warn(
      'QUEUE_ENABLED=false: not enqueueing TikTok job. Start Redis and set QUEUE_ENABLED=true.',
    );
    return this.asNoopJob(jobData);
  }

  async removeJob(_platform: PlatformQueueName, _logicalJobId: string) {
    this.logger.warn(
      'QUEUE_ENABLED=false: removeJob is a no-op. Start Redis and set QUEUE_ENABLED=true.',
    );
  }

  private asNoopJob(data: Record<string, unknown>): Job {
    return { id: 'noop', name: 'comment', data } as unknown as Job;
  }
}
