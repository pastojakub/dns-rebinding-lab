import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // NOTE: We deliberately do NOT enable CORS.
  // The Same-Origin Policy already blocks a cross-origin page from reading our
  // responses. DNS rebinding is interesting precisely because it defeats SOP
  // *without* CORS: after the rebind the browser thinks it is same-origin.
  // Close idle keep-alive connections quickly so the browser re-resolves DNS
  // on each request (relevant once the rebind has happened).
  const server = app.getHttpServer();
  server.keepAliveTimeout = 1;
  server.headersTimeout = 2000;

  const port = parseInt(process.env.PORT || '8080', 10);
  await app.listen(port, '0.0.0.0');

  const logger = new Logger('InternalService');
  const defense = process.env.DEFENSE_ENABLED === 'true';
  logger.log(`Simulated internal service listening on :${port}`);
  logger.log(`Host-header defense: ${defense ? 'ENABLED' : 'DISABLED'}`);
  if (defense) {
    logger.log(`Allowed hosts: ${process.env.ALLOWED_HOSTS}`);
  }
}
bootstrap();
