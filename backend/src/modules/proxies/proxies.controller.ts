import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateProxyDto } from './dto/create-proxy.dto';
import { UpdateProxyDto } from './dto/update-proxy.dto';
import { ProxiesService } from './proxies.service';

@Controller('proxies')
export class ProxiesController {
  constructor(private readonly proxiesService: ProxiesService) {}

  @Post()
  create(@Body() dto: CreateProxyDto) {
    return this.proxiesService.create(dto);
  }

  @Get()
  findAll() {
    return this.proxiesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.proxiesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProxyDto) {
    return this.proxiesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.proxiesService.remove(id);
  }
}
