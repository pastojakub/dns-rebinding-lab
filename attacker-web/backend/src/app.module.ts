import { Module } from '@nestjs/common';
import { MarkerController } from './marker.controller';

@Module({
  controllers: [MarkerController],
})
export class AppModule {}
