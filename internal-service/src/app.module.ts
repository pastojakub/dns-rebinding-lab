import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { AppController } from './app.controller';
import { LabController } from './lab.controller';
import { AppService } from './app.service';
import { HostGuardMiddleware } from './host-guard.middleware';

@Module({
  controllers: [AppController, LabController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply the Host-header defense to every route.
    consumer.apply(HostGuardMiddleware).forRoutes('*');
  }
}
