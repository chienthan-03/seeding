import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from '../../common/database/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check(@Res({ passthrough: true }) res: Response) {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        timestamp: new Date().toISOString(),
        database: 'healthy',
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Database check failed';
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        database: 'unhealthy',
        error: message,
      };
    }
  }
}
