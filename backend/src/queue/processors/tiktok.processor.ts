import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Job } from 'bullmq';

import { PrismaService } from '../../common/database/prisma.service';

@Processor('tiktok')
@Injectable()
export class TikTokProcessor extends WorkerHost {
  private readonly logger = new Logger(TikTokProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job) {
    const payload = job.data as { jobId?: string; accountId?: string };
    const { jobId, accountId } = payload;

    if (!jobId || !accountId) {
      this.logger.warn(
        `TikTok stub: job ${job.id} missing jobId/accountId (no Prisma updates)`,
      );
      return { success: true };
    }

    const dbJob = await this.prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!dbJob) {
      throw new Error(`Job not found: ${jobId}`);
    }

    if (dbJob.accountId !== accountId) {
      throw new Error('Invalid job payload: accountId does not match job');
    }

    await this.prisma.job.update({
      where: { id: jobId },
      data: {
        status: 'RUNNING',
        startedAt: new Date(),
      },
    });

    try {
      this.logger.log(
        `TikTok stub: job ${jobId} (no browser automation in this phase)`,
      );

      await this.prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
          progress: 100,
        },
      });

      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      await this.prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'FAILED',
          completedAt: new Date(),
          errorMessage: message,
        },
      });

      throw error;
    }
  }
}
