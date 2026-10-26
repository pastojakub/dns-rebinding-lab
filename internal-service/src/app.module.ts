import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HostGuardMiddleware } from './host-guard.middleware';

@Module({
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply the Host-header defense to every route.
    consumer.apply(HostGuardMiddleware).forRoutes('*');
  }
}
