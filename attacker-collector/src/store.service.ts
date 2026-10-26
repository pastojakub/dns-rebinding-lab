import { Injectable } from '@nestjs/common';

export interface Loot {
  receivedAt: string;
  origin: string;
  data: unknown;
}

@Injectable()
export class StoreService {
  private loot: Loot[] = [];

  add(origin: string, data: unknown) {
    this.loot.unshift({
      receivedAt: new Date().toISOString(),
      origin: origin || 'unknown',
      data,
    });
    // keep the last 50 entries
    this.loot = this.loot.slice(0, 50);
  }

  all(): Loot[] {
    return this.loot;
  }

  clear() {
    this.loot = [];
  }
}
