import { describe, expect, test } from 'vitest';
import { NAV_GROUPS, ROUTES, legacySubview, pathFor, resolveLocation, viewForShortcut, viewFromHash, viewFromPath } from '../src/lib/navigation';

const at = (pathname: string, hash = '', search = '') => resolveLocation({ pathname, search, hash });

describe('navigation model', () => {
  test('organizes every route into task-based groups', () => {
    expect(NAV_GROUPS.map(({ label }) => label)).toEqual(['Text', 'Images', 'Site']);
    expect(NAV_GROUPS.flatMap(({ items }) => items.map(({ id }) => id))).toEqual([
      'scrub', 'watermark', 'images', 'home', 'docs', 'legal', 'about',
    ]);
  });

  test('parses known hashes and defaults unknown routes to home', () => {
    expect(viewFromHash('#images')).toBe('images');
    expect(viewFromHash('#nope')).toBe('home');
    expect(viewFromHash('')).toBe('home');
  });

  test('a demo query inside the hash does not change the route', () => {
    expect(viewFromHash('#scrub?demo=incident-log')).toBe('scrub');
    expect(viewFromHash('#prompt?demo=mask-restore')).toBe('scrub');
    expect(legacySubview('#prompt?demo=mask-restore')).toBe('restore');
  });

  test('links to the merged tools still open the tool that replaced them', () => {
    expect(viewFromHash('#prompt')).toBe('scrub');
    expect(viewFromHash('#metadata')).toBe('images');
    expect(viewFromHash('#media')).toBe('images');
    expect(legacySubview('#prompt')).toBe('restore');
    expect(legacySubview('#media')).toBe('cover');
    expect(legacySubview('#metadata')).toBeNull();
    expect(legacySubview('#scrub')).toBeNull();
  });

  test('resolves shortcuts unless focus is in an editable control', () => {
    expect(viewForShortcut('2', false)).toBe('watermark');
    expect(viewForShortcut('3', false)).toBe('images');
    expect(viewForShortcut('D', false)).toBe('docs');
    expect(viewForShortcut('2', true)).toBeNull();
    expect(viewForShortcut('?', false)).toBeNull();
  });
});

describe('page addresses', () => {
  test('every page has its own path, title and description', () => {
    expect(pathFor('scrub')).toBe('/text-scrubber');
    expect(pathFor('watermark')).toBe('/watermark-cleaner');
    expect(pathFor('images')).toBe('/image-cleaner');
    expect(pathFor('docs')).toBe('/docs');
    expect(pathFor('legal')).toBe('/privacy');
    expect(pathFor('about')).toBe('/about');
    const paths = Object.values(ROUTES).map(({ path }) => path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const { title, description } of Object.values(ROUTES)) {
      expect(title).toMatch(/AIScrubber/);
      expect(title).not.toMatch(/[—–]/);
      expect(description.length).toBeGreaterThan(50);
      expect(description.length).toBeLessThanOrEqual(160);
      expect(description).not.toMatch(/[—–]/);
    }
  });

  test('reads paths with or without a trailing slash', () => {
    expect(viewFromPath('/text-scrubber')).toBe('scrub');
    expect(viewFromPath('/docs/')).toBe('docs');
    expect(viewFromPath('/')).toBe('home');
    expect(viewFromPath('/nope')).toBeNull();
  });

  test('a clean path needs no redirect', () => {
    expect(at('/image-cleaner')).toEqual({ view: 'images', subview: null, redirect: null, notFound: false });
    expect(at('/')).toEqual({ view: 'home', subview: null, redirect: null, notFound: false });
  });

  test('old hash links move to the real path and keep the demo', () => {
    expect(at('/', '#scrub')).toEqual({ view: 'scrub', subview: null, redirect: '/text-scrubber', notFound: false });
    expect(at('/', '#legal')).toEqual({ view: 'legal', subview: null, redirect: '/privacy', notFound: false });
    expect(at('/', '#prompt')).toEqual({ view: 'scrub', subview: 'restore', redirect: '/text-scrubber', notFound: false });
    expect(at('/', '#media')).toEqual({ view: 'images', subview: 'cover', redirect: '/image-cleaner', notFound: false });
    expect(at('/', '#scrub?demo=incident-log')).toEqual({ view: 'scrub', subview: null, redirect: '/text-scrubber?demo=incident-log', notFound: false });
    expect(at('/', '#scrub', '?demo=everyday-message').redirect).toBe('/text-scrubber?demo=everyday-message');
  });

  test('in-page anchors are not routes', () => {
    expect(at('/', '#workspace')).toEqual({ view: 'home', subview: null, redirect: null, notFound: false });
    expect(at('/docs', '#mcp-tools')).toEqual({ view: 'docs', subview: null, redirect: null, notFound: false });
  });

  test('unknown paths are not found, and keep their address', () => {
    expect(at('/nope')).toEqual({ view: 'home', subview: null, redirect: null, notFound: true });
    expect(at('/guides/missing/').notFound).toBe(true);
    expect(at('/nope', '#scrub').redirect).toBe('/text-scrubber');
  });

  test('trailing slashes are tidied', () => {
    expect(at('/docs/').redirect).toBe('/docs');
  });
});
