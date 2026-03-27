import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { JobsOptions, Queue } from 'bullmq';

const defaultJobOptions: JobsOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 5000,
  },
  removeOnComplete: 100,
  removeOnFail: 500,
};

export type PlatformQueueName = 'facebook' | 'tiktok';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('facebook') private readonly facebookQueue: Queue,
    @InjectQueue('tiktok') private readonly tiktokQueue: Queue,
  ) {}

  async addFacebookJob(
    jobData: Record<string, unknown>,
    options?: Pick<JobsOptions, 'jobId'>,
  ) {
    return this.facebookQueue.add('comment', jobData, {
      ...defaultJobOptions,
      ...options,
    });
  }

  async addTikTokJob(
    jobData: Record<string, unknown>,
    options?: Pick<JobsOptions, 'jobId'>,
  ) {
    return this.tiktokQueue.add('comment', jobData, {
      ...defaultJobOptions,
      ...options,
    });
  }

  async removeJob(platform: PlatformQueueName, logicalJobId: string) {
    const queue =
      platform === 'facebook' ? this.facebookQueue : this.tiktokQueue;
    const job = await queue.getJob(logicalJobId);
    if (job) {
      await job.remove();
    }
  }
}
