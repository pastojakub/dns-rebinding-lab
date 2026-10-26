import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// While `rebind.lab` still points at the ATTACKER, a same-origin fetch to
// /internal/secret lands here. We return a harmless marker so the exploit can
// tell it has not rebound yet. After the DNS rebinds to the internal service,
// this exact URL is served by that service instead — same origin, as far as the
// browser is concerned.
export function GET() {
  return NextResponse.json({
    source: 'attacker',
    note: 'Still resolving to the attacker server. Waiting for DNS rebind...',
  });
}
