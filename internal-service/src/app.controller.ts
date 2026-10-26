import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getRoot() {
    return this.appService.getInfo();
  }

  @Get('health')
  getHealth() {
    return { status: 'ok', source: 'internal-service' };
  }

  // This is the endpoint the exploit reaches same-origin after the rebind.
  @Get('internal/secret')
  getSecret() {
    return this.appService.getSecret();
  }
}
