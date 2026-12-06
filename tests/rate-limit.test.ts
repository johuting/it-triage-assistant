import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The limiter keeps its counters in module-level state, so each test gets a
// fresh copy of the module via resetModules + dynamic import.
async function freshRateLimit() {
  vi.resetModules();
  const mod = await import('@/lib/rate-limit');
  return mod.rateLimit;
}

const MAX_REQUESTS = 20;
const WINDOW_MS = 60 * 60 * 1000;

describe('rateLimit', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('allows requests under the limit and counts remaining down', async () => {
    const rateLimit = await freshRateLimit();

    const first = rateLimit('1.1.1.1');
    expect(first).toEqual({ success: true, remaining: MAX_REQUESTS - 1 });

    for (let i = 2; i < MAX_REQUESTS; i++) {
      expect(rateLimit('1.1.1.1').success).toBe(true);
    }

    const twentieth = rateLimit('1.1.1.1');
    expect(twentieth).toEqual({ success: true, remaining: 0 });
  });

  it('refuses the request over the limit', async () => {
    const rateLimit = await freshRateLimit();

    for (let i = 0; i < MAX_REQUESTS; i++) {
      rateLimit('2.2.2.2');
    }

    expect(rateLimit('2.2.2.2')).toEqual({ success: false, remaining: 0 });
  });

  it('tracks separate IPs independently', async () => {
    const rateLimit = await freshRateLimit();

    for (let i = 0; i < MAX_REQUESTS + 1; i++) {
      rateLimit('3.3.3.3');
    }
    expect(rateLimit('3.3.3.3').success).toBe(false);

    expect(rateLimit('4.4.4.4')).toEqual({
      success: true,
      remaining: MAX_REQUESTS - 1,
    });
  });

  it('resets the counter after the one-hour window elapses', async () => {
    const rateLimit = await freshRateLimit();

    for (let i = 0; i < MAX_REQUESTS; i++) {
      rateLimit('5.5.5.5');
    }
    expect(rateLimit('5.5.5.5').success).toBe(false);

    // Just before the window ends it is still blocked.
    vi.advanceTimersByTime(WINDOW_MS - 1);
    expect(rateLimit('5.5.5.5').success).toBe(false);

    // Once the window has passed, the counter starts over.
    vi.advanceTimersByTime(2);
    expect(rateLimit('5.5.5.5')).toEqual({
      success: true,
      remaining: MAX_REQUESTS - 1,
    });
  });
});
