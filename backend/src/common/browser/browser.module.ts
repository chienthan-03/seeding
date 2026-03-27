import { Module } from '@nestjs/common';
import { AntiDetectService } from './anti-detect.service';
import { BrowserService } from './browser.service';

@Module({
  providers: [BrowserService, AntiDetectService],
  exports: [BrowserService],
})
export class BrowserModule {}
