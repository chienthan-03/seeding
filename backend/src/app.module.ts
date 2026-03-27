import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BrowserModule } from './common/browser/browser.module';
import { PrismaModule } from './common/database/prisma.module';
import { AccountsModule } from './modules/accounts/accounts.module';
import { ProxiesModule } from './modules/proxies/proxies.module';
import { SettingsModule } from './modules/settings/settings.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { TemplatesModule } from './modules/templates/templates.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { HealthModule } from './modules/health/health.module';
import { QueueModule } from './queue/queue.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    BrowserModule,
    AccountsModule,
    JobsModule,
    TemplatesModule,
    ProxiesModule,
    SettingsModule,
    DashboardModule,
    HealthModule,
    QueueModule.register(),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
