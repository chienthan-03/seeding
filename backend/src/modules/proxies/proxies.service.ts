import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { CreateProxyDto } from './dto/create-proxy.dto';
import { UpdateProxyDto } from './dto/update-proxy.dto';

@Injectable()
export class ProxiesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateProxyDto) {
    return this.prisma.proxy.create({
      data: {
        host: data.host,
        port: data.port,
        username: data.username,
        password: data.password,
        status: data.status,
        country: data.country,
      },
    });
  }

  async findAll() {
    return this.prisma.proxy.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const proxy = await this.prisma.proxy.findUnique({ where: { id } });
    if (!proxy) {
      throw new NotFoundException(`Proxy ${id} not found`);
    }
    return proxy;
  }

  async update(id: string, data: UpdateProxyDto) {
    await this.ensureExists(id);
    return this.prisma.proxy.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    return this.prisma.proxy.delete({ where: { id } });
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.proxy.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException(`Proxy ${id} not found`);
    }
  }
}
