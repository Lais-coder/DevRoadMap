import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  // Atrás do proxy da hospedagem, o IP de quem acessa vem no cabeçalho
  // X-Forwarded-For. Só confie nele quando houver mesmo um proxy na frente.
  const proxyHops = Number(config.get<string>('TRUST_PROXY_HOPS') ?? 0);
  if (proxyHops > 0) app.set('trust proxy', proxyHops);

  app.use(helmet());
  // A importação dos dados do aparelho passa do limite padrão (100 kB).
  app.useBodyParser('json', { limit: '3mb' });

  const rawCorsOrigin = config.get<string>('CORS_ORIGIN') ?? '*';
  const corsOrigin =
    rawCorsOrigin === '*'
      ? true
      : rawCorsOrigin
          .split(',')
          .map((item) => item.trim().replace(/\/+$/, ''))
          .filter(Boolean);

  app.enableCors({
    origin: corsOrigin,
    credentials: true,
    // Sem isso, o navegador repete a verificação antes de cada pedido.
    maxAge: 7200,
  });

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('DevRoadmap API')
    .setDescription(
      'API em NestJS + Prisma + PostgreSQL para o aplicativo DevRoadmap',
    )
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  app.enableShutdownHooks();

  const port = Number(config.get<string>('PORT') ?? 3333);
  await app.listen(port);
}

void bootstrap();
