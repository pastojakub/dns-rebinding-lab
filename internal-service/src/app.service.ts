import { Injectable } from '@nestjs/common';
import { labState, LAB_FLAG } from './lab-state';

/*
 * The "crown jewels" of the internal service. Entirely fake, lab-only data.
 * In the real world this might be a router admin panel, a cloud metadata
 * endpoint, a Kubernetes dashboard, an internal CI server, etc. — anything
 * that trusts the network instead of authenticating the caller.
 */
@Injectable()
export class AppService {
  getSecret() {
    return {
      source: 'internal-service',
      service: 'ACME Internal Admin API (SIMULATED — lab data only)',
      warning:
        'This service has NO authentication. It trusts any client that can ' +
        'reach it on the internal network. That assumption is exactly what ' +
        'DNS rebinding breaks.',
      // The capture-the-flag goal — only readable once the rebind succeeds.
      flag: LAB_FLAG,
      secret: {
        adminUser: 'root',
        adminPassword: 'LAB-FAKE-sup3rs3cret!',
        apiKey: 'sk_internal_LAB-FAKE-7f3c9a21d4e6',
        databaseUrl: 'postgres://internal-db.lab:5432/customers',
        employees: [
          { name: 'Jana Nováková', role: 'CFO', salaryEur: 92000 },
          { name: 'Peter Horváth', role: 'DevOps', salaryEur: 68000 },
          { name: 'Zuzana Kováčová', role: 'HR Lead', salaryEur: 61000 },
        ],
      },
      capturedAt: new Date().toISOString(),
    };
  }

  getInfo() {
    return {
      source: 'internal-service',
      name: 'ACME Internal Admin API (SIMULATED)',
      message:
        'You are talking to the simulated INTERNAL service. On a real network ' +
        'this would only be reachable from inside the perimeter.',
      endpoints: ['GET /', 'GET /health', 'GET /internal/secret'],
      defenseEnabled: labState.defenseEnabled,
    };
  }
}
