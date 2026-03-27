import 'dotenv/config';

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { isQueueEnabled } from './queue/queue-enabled.util';

async function bootstrap() {
  if (!isQueueEnabled()) {
    console.log(
      '[Nest] BullMQ disabled (QUEUE_ENABLED=false). Start Redis and set QUEUE_ENABLED=true to enable queues.',
    );
  }

  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableCors({
    origin: ['http://localhost:5173'],
    credentials: true,
  });
  app.setGlobalPrefix('api');

  const port = Number(process.env.PORT) || 3000;

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Seeding API')
    .setDescription('REST API cho ứng dụng seeding (Facebook, TikTok, …)')
    .setVersion('1.0')
    .addServer(`http://localhost:${port}`, 'Local')
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument, {
    customSiteTitle: 'Seeding API — Swagger',
    useGlobalPrefix: true,
  });
  await app.listen(port);
  console.log(`Backend running on http://localhost:${port}`);
  console.log(`Swagger UI: http://localhost:${port}/api/docs`);
}
bootstrap();
