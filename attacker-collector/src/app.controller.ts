import { Body, Controller, Get, Header, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { StoreService } from './store.service';
import { dashboardHtml } from './dashboard';

@Controller()
export class AppController {
  constructor(private readonly store: StoreService) {}

  // The exploit POSTs the stolen secret here.
  @Post('collect')
  collect(@Body() body: any, @Req() req: Request) {
    const origin = (req.headers['origin'] as string) || 'unknown';
    this.store.add(origin, body);
    // eslint-disable-next-line no-console
    console.log('[LOOT] received exfiltrated data from', origin);
    return { status: 'received' };
  }

  @Get('log')
  log() {
    return this.store.all();
  }

  @Post('clear')
  clear() {
    this.store.clear();
    return { status: 'cleared' };
  }

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  dashboard() {
    return dashboardHtml();
  }
}
