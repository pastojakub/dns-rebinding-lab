import { join } from 'path';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // The attacker fully controls this server, so it happily accepts cross-origin
  // requests from the exploit page to receive the stolen data.
  app.enableCors({ origin: '*' });

  // Self-hosted fonts for the dashboard (served at /fonts/*). The dashboard
  // route at '/' still falls through to the controller.
  app.useStaticAssets(join(__dirname, '..', 'public'));

  const port = parseInt(process.env.PORT || '9000', 10);
  await app.listen(port, '0.0.0.0');

  new Logger('Collector').log(`Attacker collector listening on :${port}`);
}
bootstrap();
