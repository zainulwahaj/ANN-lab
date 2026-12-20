// Web health check (used by the Lab 14 route-handler test and Lab 15)
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await fetch(`${process.env.API_URL}/health`, { cache: 'no-store', signal: AbortSignal.timeout(2000) });
    return Response.json({ status: res.ok ? 'ok' : 'degraded', api: res.status }, { status: res.ok ? 200 : 503 });
  } catch {
    return Response.json({ status: 'down', api: null }, { status: 503 });
  }
}
