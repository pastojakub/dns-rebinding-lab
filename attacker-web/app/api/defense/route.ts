import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Out-of-band lab control. Runs on the attacker web server, so it reaches the
// internal service directly by IP (its /lab/* endpoints are exempt from the
// Host-header guard). This lets the "defender" step flip the defense from the
// browser with no container restart.
const INTERNAL_CONTROL_URL =
  process.env.INTERNAL_CONTROL_URL || 'http://10.88.0.20:8080';

export async function GET() {
  try {
    const r = await fetch(`${INTERNAL_CONTROL_URL}/lab/defense`, { cache: 'no-store' });
    return NextResponse.json(await r.json());
  } catch (e: any) {
    return NextResponse.json(
      { enabled: false, error: String(e?.message || e) },
      { status: 502 },
    );
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  try {
    const r = await fetch(`${INTERNAL_CONTROL_URL}/lab/defense`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: body?.enabled === true }),
    });
    return NextResponse.json(await r.json());
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: String(e?.message || e) },
      { status: 502 },
    );
  }
}
