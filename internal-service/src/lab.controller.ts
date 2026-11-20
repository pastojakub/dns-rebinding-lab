import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import { labState, LAB_FLAG } from './lab-state';

/*
 * LAB CONTROL PLANE (out-of-band, teaching only).
 * -----------------------------------------------------------------------------
 * These /lab/* endpoints are NOT part of the attack or of a realistic internal
 * service. They exist so the exercise can run entirely in the browser:
 *   - the "defender" step toggles the Host-header defense at runtime, and
 *   - the CTF step verifies the captured flag.
 *
 * They are deliberately EXEMPT from the Host-header guard (see
 * host-guard.middleware.ts) so the defender can switch the defense on even
 * while the attacker origin is active. A real deployment would never expose
 * this.
 */
@Controller('lab')
export class LabController {
  private readonly logger = new Logger('LabControl');

  @Get('defense')
  getDefense() {
    return {
      enabled: labState.defenseEnabled,
      allowedHosts: (process.env.ALLOWED_HOSTS || 'localhost')
        .split(',')
        .map((h) => h.trim())
        .filter(Boolean),
    };
  }

  @Post('defense')
  setDefense(@Body() body: { enabled?: boolean }) {
    labState.defenseEnabled = body?.enabled === true;
    this.logger.warn(
      `Defense toggled ${labState.defenseEnabled ? 'ON' : 'OFF'} via lab control`,
    );
    return { enabled: labState.defenseEnabled };
  }

  @Post('verify')
  verifyFlag(@Body() body: { flag?: string }) {
    const submitted = (body?.flag || '').trim();
    const correct = submitted.length > 0 && submitted === LAB_FLAG;
    return {
      correct,
      message: correct
        ? 'Správny flag! Práve si cez DNS rebinding prečítal interné dáta.'
        : 'Nesprávny flag. Flag získaš jedine prečítaním /internal/secret po rebinde.',
    };
  }
}
