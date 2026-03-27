import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AccountStatus,
  JobStatus,
  Platform,
  Prisma,
} from '@prisma/client';

import { PrismaService } from '../../common/database/prisma.service';
import { PlatformQueueName, QueueService } from '../../queue/queue.service';
import { CreateJobDto } from './dto/create-job.dto';
import { JobQueryDto } from './dto/job-query.dto';

@Injectable()
export class JobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: QueueService,
  ) {}

  async create(dto: CreateJobDto) {
    const account = await this.prisma.account.findUnique({
      where: { id: dto.accountId },
    });

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    if (account.status !== AccountStatus.ACTIVE) {
      throw new BadRequestException('Account is not active');
    }

    const job = await this.prisma.job.create({
      data: {
        accountId: dto.accountId,
        type: dto.type,
        targetUrl: dto.targetUrl,
        targetId: dto.targetId,
        useAI: dto.useAI ?? false,
        templateIds: dto.templateIds ?? [],
        aiPrompt: dto.aiPrompt,
        scheduledFor: dto.scheduledFor ?? new Date(),
        config: dto.config as unknown as Prisma.InputJsonValue,
      },
    });

    const payload = { jobId: job.id, accountId: account.id };
    const queueName = this.getPlatformQueueName(account.platform);

    if (queueName === 'facebook') {
      await this.queue.addFacebookJob(payload, { jobId: job.id });
    } else {
      await this.queue.addTikTokJob(payload, { jobId: job.id });
    }

    return job;
  }

  async findAll(query: JobQueryDto) {
    const where: Prisma.JobWhereInput = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.accountId) {
      where.accountId = query.accountId;
    }

    return this.prisma.job.findMany({
      where,
      include: {
        account: { select: { username: true, platform: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: {
        account: true,
        logs: { orderBy: { timestamp: 'desc' }, take: 50 },
      },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    return job;
  }

  async pause(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: { account: true },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    if (job.status !== JobStatus.PENDING && job.status !== JobStatus.RUNNING) {
      throw new BadRequestException('Job cannot be paused in current status');
    }

    const platform = this.getPlatformQueueName(job.account.platform);
    await this.queue.removeJob(platform, id);

    return this.prisma.job.update({
      where: { id },
      data: { status: JobStatus.PAUSED },
    });
  }

  async resume(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: { account: true },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    if (job.status !== JobStatus.PAUSED) {
      throw new BadRequestException('Only paused jobs can be resumed');
    }

    if (job.account.status !== AccountStatus.ACTIVE) {
      throw new BadRequestException('Account is not active');
    }

    await this.prisma.job.update({
      where: { id },
      data: { status: JobStatus.PENDING },
    });

    const payload = { jobId: job.id, accountId: job.accountId };
    const platform = this.getPlatformQueueName(job.account.platform);

    if (platform === 'facebook') {
      await this.queue.addFacebookJob(payload, { jobId: job.id });
    } else {
      await this.queue.addTikTokJob(payload, { jobId: job.id });
    }

    return this.prisma.job.findUnique({
      where: { id },
      include: {
        account: { select: { username: true, platform: true } },
      },
    });
  }

  async cancel(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: { account: true },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    if (
      job.status === JobStatus.COMPLETED ||
      job.status === JobStatus.CANCELLED ||
      job.status === JobStatus.FAILED
    ) {
      throw new BadRequestException('Job cannot be cancelled in current status');
    }

    const platform = this.getPlatformQueueName(job.account.platform);
    await this.queue.removeJob(platform, id);

    return this.prisma.job.update({
      where: { id },
      data: { status: JobStatus.CANCELLED },
    });
  }

  private getPlatformQueueName(platform: Platform): PlatformQueueName {
    return platform === Platform.FACEBOOK ? 'facebook' : 'tiktok';
  }
}
