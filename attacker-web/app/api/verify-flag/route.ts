import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Grades the submitted flag server-side against the real internal flag.
// Proxies to the internal service's /lab/verify (exempt from the Host guard).
const INTERNAL_CONTROL_URL =
  process.env.INTERNAL_CONTROL_URL || 'http://10.88.0.20:8080';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  try {
    const r = await fetch(`${INTERNAL_CONTROL_URL}/lab/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ flag: body?.flag ?? '' }),
    });
    return NextResponse.json(await r.json());
  } catch (e: any) {
    return NextResponse.json(
      { correct: false, error: String(e?.message || e) },
      { status: 502 },
    );
  }
}
