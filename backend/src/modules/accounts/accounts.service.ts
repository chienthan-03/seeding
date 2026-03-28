import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/database/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateAccountDto) {
    return this.prisma.account.create({
      data: {
        platform: data.platform,
        username: data.username,
        displayName: data.displayName,
        cookies: data.cookies as Prisma.InputJsonValue,
        proxyId: data.proxyId,
        dailyLimit: data.dailyLimit ?? 50,
      },
    });
  }

  async findAll() {
    return this.prisma.account.findMany({
      include: { proxy: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const account = await this.prisma.account.findUnique({
      where: { id },
      include: { proxy: true, jobs: true },
    });
    if (!account) {
      throw new NotFoundException(`Account ${id} not found`);
    }
    return account;
  }

  async update(id: string, data: UpdateAccountDto) {
    await this.ensureExists(id);
    return this.prisma.account.update({
      where: { id },
      data: data as Prisma.AccountUpdateInput,
    });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    return this.prisma.account.delete({ where: { id } });
  }

  async pause(id: string) {
    await this.ensureExists(id);
    return this.prisma.account.update({
      where: { id },
      data: { status: 'PAUSED' },
    });
  }

  async resume(id: string) {
    await this.ensureExists(id);
    return this.prisma.account.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.account.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException(`Account ${id} not found`);
    }
  }
}
