import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/database/prisma.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';

@Injectable()
export class TemplatesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateTemplateDto) {
    return this.prisma.template.create({
      data: {
        name: data.name,
        content: data.content,
        variables:
          data.variables !== undefined
            ? (data.variables as Prisma.InputJsonValue)
            : undefined,
        isActive: data.isActive ?? true,
        platform: data.platform,
      },
    });
  }

  async findAll() {
    return this.prisma.template.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, data: UpdateTemplateDto) {
    await this.ensureExists(id);
    return this.prisma.template.update({
      where: { id },
      data: data as Prisma.TemplateUpdateInput,
    });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    return this.prisma.template.delete({ where: { id } });
  }

  private async ensureExists(id: string) {
    const row = await this.prisma.template.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!row) {
      throw new NotFoundException(`Template ${id} not found`);
    }
  }
}
