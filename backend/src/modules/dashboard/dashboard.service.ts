import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const [
      totalAccounts,
      activeAccounts,
      totalJobs,
      runningJobs,
      successToday,
      failedToday,
    ] = await this.prisma.$transaction([
      this.prisma.account.count(),
      this.prisma.account.count({ where: { status: 'ACTIVE' } }),
      this.prisma.job.count(),
      this.prisma.job.count({ where: { status: 'RUNNING' } }),
      this.prisma.jobLog.count({
        where: {
          timestamp: { gte: startOfDay, lt: endOfDay },
          success: true,
        },
      }),
      this.prisma.jobLog.count({
        where: {
          timestamp: { gte: startOfDay, lt: endOfDay },
          success: false,
        },
      }),
    ]);

    const denom = successToday + failedToday;
    const successRate =
      denom === 0 ? 0 : Math.round((successToday / denom) * 100);

    return {
      activeAccounts,
      totalAccounts,
      runningJobs,
      totalJobs,
      commentsToday: successToday,
      failedToday,
      successRate,
    };
  }

  async getRecentActivity(page = 1, pageSize = 10) {
    const skip = (page - 1) * pageSize;
    const [logs, totalCount] = await this.prisma.$transaction([
      this.prisma.jobLog.findMany({
        skip,
        take: pageSize,
        orderBy: { timestamp: 'desc' },
        include: {
          job: {
            include: {
              account: { select: { username: true, platform: true } },
            },
          },
        },
      }),
      this.prisma.jobLog.count(),
    ]);

    return {
      data: logs.map((log) => ({
        id: log.id,
        action: log.action,
        success: log.success,
        username: log.job.account.username,
        platform: log.job.account.platform,
        timestamp: log.timestamp,
      })),
      totalCount,
    };
  }
}
