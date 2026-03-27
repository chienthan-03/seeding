import { Module } from '@nestjs/common';
import { BrowserModule } from '../common/browser/browser.module';
import { FacebookWorker } from './facebook.worker';

@Module({
  imports: [BrowserModule],
  providers: [FacebookWorker],
  exports: [FacebookWorker],
})
export class WorkersModule {}
