import { readFile } from 'node:fs/promises';
import { describe, expect, test } from 'vitest';

const asset = (name) => readFile(new URL(`../public/${name}`, import.meta.url));
const pngSize = (source) => ({ width: source.readUInt32BE(16), height: source.readUInt32BE(20) });

describe('brand assets', () => {
test('AIScrubber ships the approved redaction identity', async () => {
  const [logo, cover, favicon, apple, og] = await Promise.all([
    asset('logo-mark.svg'), asset('cover.svg'), asset('favicon.png'), asset('apple-touch-icon.png'), asset('og.png'),
  ]);
  expect(logo.toString()).toMatch(/<title[^>]*>AIScrubber logo<\/title>/);
  expect(cover.toString()).toMatch(/Scrub sensitive data before it reaches an AI\./);
  expect(pngSize(favicon)).toEqual({ width: 32, height: 32 });
  expect(pngSize(apple)).toEqual({ width: 180, height: 180 });
  expect(pngSize(og)).toEqual({ width: 1200, height: 630 });
});

test('every HTML page points the browser at the same icon set', async () => {
  const { readdir } = await import('node:fs/promises');
  const guides = (await readdir(new URL('../public/guides/', import.meta.url), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => `../public/guides/${d.name}/index.html`);
  guides.push('../public/guides/index.html');
  for (const page of ['../index.html', ...guides]) {
    const html = (await readFile(new URL(page, import.meta.url))).toString();
    expect(html, page).toContain('href="/favicon.ico?v=3"');
    expect(html, page).toContain('href="/favicon.svg?v=3"');
    expect(html, page).toContain('href="/apple-touch-icon.png?v=3"');
  }
  const ico = await asset('favicon.ico');
  expect(ico.readUInt16LE(2)).toBe(1); // icon
  expect(ico.readUInt16LE(4)).toBe(3); // 16, 32 and 48 px
  const manifest = JSON.parse((await asset('site.webmanifest')).toString());
  expect(manifest.icons.map((i) => i.sizes)).toEqual(['192x192', '512x512']);
  expect(pngSize(await asset('icon-512.png'))).toEqual({ width: 512, height: 512 });
});
});
