import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

// supabaseEnabled is computed at module load, so make sure the env vars are
// gone before the route module is imported.
async function loadRouteWithoutSupabaseEnv() {
  vi.resetModules();
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return import('@/app/api/tickets/route');
}

describe('/api/tickets without Supabase configured', () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
  });

  it('GET returns an empty, disabled payload', async () => {
    const { GET } = await loadRouteWithoutSupabaseEnv();
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ tickets: [], enabled: false });
  });

  it('POST reports saved: false without touching the body', async () => {
    const { POST } = await loadRouteWithoutSupabaseEnv();
    const res = await POST(
      new NextRequest('http://localhost/api/tickets', { method: 'POST' })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ saved: false, enabled: false });
  });
});
