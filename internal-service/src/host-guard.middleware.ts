import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { labState } from './lab-state';

/*
 * THE DEFENSE.
 * -----------------------------------------------------------------------------
 * Host-header validation is the standard server-side mitigation for DNS
 * rebinding. The browser always sends the hostname the user typed in the
 * `Host` header. During a rebinding attack that value is the ATTACKER's domain
 * (e.g. `rebind.lab`), never a name this service legitimately answers to.
 *
 * By rejecting any request whose Host is not on an explicit allowlist, the
 * service refuses to serve the attacker's origin even though the TCP packets
 * arrive at the right IP and port.
 *
 * Controlled by env:
 *   DEFENSE_ENABLED = "true" | "false"
 *   ALLOWED_HOSTS   = comma-separated list of allowed Host header values
 */
@Injectable()
export class HostGuardMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HostGuard');

  private get enabled(): boolean {
    // Runtime-toggleable (seeded from DEFENSE_ENABLED). See lab-state.ts.
    return labState.defenseEnabled;
  }

  private get allowed(): string[] {
    return (process.env.ALLOWED_HOSTS || 'localhost')
      .split(',')
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean);
  }

  use(req: Request, res: Response, next: NextFunction) {
    const host = (req.headers.host || '').toLowerCase();

    // Lab control plane (/lab/*) is out-of-band and always allowed, so the
    // defender can toggle the defense even while the attacker origin is active.
    if ((req.originalUrl || req.url || '').split('?')[0].startsWith('/lab')) {
      return next();
    }

    if (!this.enabled) {
      this.logger.verbose(`(defense off) allowing Host="${host}" ${req.method} ${req.url}`);
      return next();
    }

    const hostname = host.split(':')[0];
    const isAllowed =
      this.allowed.includes(host) || this.allowed.includes(hostname);

    if (isAllowed) {
      this.logger.verbose(`allowing Host="${host}" ${req.method} ${req.url}`);
      return next();
    }

    this.logger.warn(
      `BLOCKED request with untrusted Host="${host}" ${req.method} ${req.url} — possible DNS rebinding`,
    );
    return res.status(403).json({
      error: 'Forbidden',
      reason: 'Host header not allowed',
      received_host: host,
      allowed_hosts: this.allowed,
      note:
        'This service only answers to its own hostnames. The DNS rebinding ' +
        'attack is blocked because the browser sent the attacker domain in ' +
        'the Host header.',
    });
  }
}
