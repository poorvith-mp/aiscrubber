// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest';

type Env = { ASSETS: { fetch: (req: Request) => Promise<Response> }; SITE_KV: { get: (key: string) => Promise<unknown> } };

const assets = {
  fetch: async (req: Request) => {
    const { pathname } = new URL(req.url);
    if (pathname === '/robots.txt') return new Response('User-agent: *\nAllow: /\n', { headers: { 'Content-Type': 'text/plain' } });
    return new Response('<!doctype html><html><head><title>AIScrubber</title></head><body><div id="root"></div></body></html>', {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  },
};

function kv(values: Record<string, unknown>) {
  return { get: async (key: string) => values[key] ?? null, getWithMetadata: async () => null };
}

// The kit caches settings per isolate, so each test loads a fresh copy of the Worker.
async function worker() {
  vi.resetModules();
  return (await import('../worker/index.js')).default as { fetch: (req: Request, env: Env, ctx: unknown) => Promise<Response> };
}

const ctx = { waitUntil: () => {} };

describe('site Worker (site kit)', () => {
  beforeEach(() => vi.resetModules());

  test('adds security headers and a strict CSP to HTML', async () => {
    const w = await worker();
    const res = await w.fetch(new Request('https://aiscrubber.poorvithmp.com/'), { ASSETS: assets, SITE_KV: kv({}) }, ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get('Strict-Transport-Security')).toContain('max-age=63072000');
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    expect(res.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(res.headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
    expect(res.headers.get('Permissions-Policy')).toContain('camera=()');

    const csp = res.headers.get('Content-Security-Policy') || '';
    expect(csp).not.toContain('unsafe-eval');
    const script = csp.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src ')) || '';
    expect(script).not.toContain('unsafe-inline');
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain('https://fonts.googleapis.com');
    expect(csp).toContain('https://fonts.gstatic.com');
    expect(csp).toContain('https://api.github.com');
  });

  test('serves a 503 page in maintenance mode', async () => {
    const w = await worker();
    const env = { ASSETS: assets, SITE_KV: kv({ 'site:aiscrubber': { mode: 'maintenance', blockedCountries: [], messages: [] } }) };
    const res = await w.fetch(new Request('https://aiscrubber.poorvithmp.com/'), env, ctx);
    expect(res.status).toBe(503);
    expect(res.headers.get('Retry-After')).toBeTruthy();
    expect(await res.text()).toContain('Under maintenance');
  });

  test('robots.txt stays reachable, even in maintenance mode', async () => {
    const w = await worker();
    const env = { ASSETS: assets, SITE_KV: kv({ 'site:aiscrubber': { mode: 'maintenance', blockedCountries: [], messages: [] } }) };
    const res = await w.fetch(new Request('https://aiscrubber.poorvithmp.com/robots.txt'), env, ctx);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('User-agent');
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
  });

  test('a KV failure serves the site as normal', async () => {
    const w = await worker();
    const env = { ASSETS: assets, SITE_KV: { get: async () => { throw new Error('down'); } } };
    const res = await w.fetch(new Request('https://aiscrubber.poorvithmp.com/'), env, ctx);
    expect(res.status).toBe(200);
  });
});
