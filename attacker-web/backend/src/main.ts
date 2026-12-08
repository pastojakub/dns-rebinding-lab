import { join } from 'path';
import type { Request, Response, NextFunction } from 'express';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Nothing here may be cached: the exploit must run on every page load, and
  // the browser must re-resolve DNS rather than reuse a stale answer.
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // Serve the statically exported React (Next.js) lure site. Explicit routes
  // such as /internal/secret fall through to the Nest controllers.
  app.useStaticAssets(join(__dirname, '..', 'public'), {
    index: ['index.html'],
  });

  const port = parseInt(process.env.PORT || '8080', 10);
  await app.listen(port, '0.0.0.0');

  // Close keep-alive connections almost immediately so the browser opens a new
  // TCP connection — and re-resolves DNS — for each request. That is what makes
  // the rebind visible within a second or two instead of staying hidden behind
  // a reused, pinned socket.
  const server = app.getHttpServer();
  server.keepAliveTimeout = 1;
  server.headersTimeout = 2000;

  new Logger('AttackerWeb').log(`Lure site + API listening on :${port}`);
}
bootstrap();
