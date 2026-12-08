import { Controller, Get } from '@nestjs/common';

/*
 * Pre-rebind marker.
 * -----------------------------------------------------------------------------
 * While `rebind.lab` still resolves to the ATTACKER, a same-origin request to
 * /internal/secret lands here. We answer with a harmless marker so the exploit
 * can tell it has not rebound yet.
 *
 * After the DNS rebinds the hostname to the internal service, this exact path
 * is served by THAT service instead — same origin, as far as the browser is
 * concerned. Nothing else on this server is a target: the only vulnerability in
 * the lab is the DNS rebind itself.
 */
@Controller('internal')
export class MarkerController {
  @Get('secret')
  secret() {
    return {
      source: 'attacker',
      note: 'Still resolving to the attacker. Waiting for the DNS rebind…',
    };
  }
}
