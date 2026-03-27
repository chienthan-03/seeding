import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { JobType } from '@prisma/client';
import { Job } from 'bullmq';
import { PrismaService } from '../../common/database/prisma.service';
import { FacebookWorker, FacebookWorkerConfig } from '../../workers/facebook.worker';

@Processor('facebook')
@Injectable()
export class FacebookProcessor extends WorkerHost {
  private readonly logger = new Logger(FacebookProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly facebookWorker: FacebookWorker,
  ) {
    super();
  }

  async process(job: Job) {
    const payload = job.data as { jobId?: string; accountId?: string };
    const { jobId, accountId } = payload;

    if (!jobId || !accountId) {
      throw new Error('Invalid job payload: jobId and accountId are required');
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

    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
      include: { proxy: true },
    });

    if (!account) {
      await this.prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'FAILED',
          completedAt: new Date(),
          errorMessage: 'Account not found',
        },
      });
      throw new Error('Account not found');
    }

    const configJson =
      typeof dbJob.config === 'object' && dbJob.config !== null && !Array.isArray(dbJob.config)
        ? (dbJob.config as Record<string, unknown>)
        : {};

    const workerConfig: FacebookWorkerConfig = {
      jobId: dbJob.id,
      type: dbJob.type as JobType,
      templateIds: dbJob.templateIds,
      targetUrl: dbJob.targetUrl,
      delayMin: typeof configJson.delayMin === 'number' ? configJson.delayMin : undefined,
      delayMax: typeof configJson.delayMax === 'number' ? configJson.delayMax : undefined,
      maxComments: typeof configJson.maxComments === 'number' ? configJson.maxComments : undefined,
    };

    try {
      this.logger.log(`Running Facebook worker for job ${jobId}`);
      const result = await this.facebookWorker.run(account, workerConfig);

      await this.prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
          successCount: result.successCount,
          failureCount: result.failureCount,
          progress: 100,
        },
      });

      return result;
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
