import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { guideFiles } from '../scripts/guide-pages';
import { GUIDES, guidePath } from '../src/lib/guides';

const publicFile = (file: string) => fs.readFileSync(path.join(process.cwd(), 'public', file), 'utf8').replace(/\r\n/g, '\n');

describe('static guide pages', () => {
  test('the committed files match src/lib/guides.ts (run `npm run guides` after editing it)', () => {
    for (const [file, html] of Object.entries(guideFiles())) expect(publicFile(file), file).toBe(html);
  });

  test.each(GUIDES.map((guide) => [guide.slug, guide] as const))('%s has a canonical, a tool link, limitations and its own card', (slug, guide) => {
    const html = publicFile(`guides/${slug}/index.html`);
    expect(html).toContain(`<link rel="canonical" href="https://aiscrubber.poorvithmp.com/guides/${slug}/" />`);
    expect(html).toContain(`href="${guide.cta.href}"`);
    expect(html).toContain('<h2>Limitations</h2>');
    expect(html).toContain(`/social/og/${guide.card}.png`);
    expect(html).toContain(`/social/x/${guide.card}.png`);
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'social', 'og', `${guide.card}.png`))).toBe(true);
    expect(html).not.toMatch(/—/); // no em dashes in published copy
  });

  test('slugs, titles and descriptions are unique and sized for search results', () => {
    expect(new Set(GUIDES.map((guide) => guide.slug)).size).toBe(GUIDES.length);
    expect(new Set(GUIDES.map((guide) => guide.metaTitle)).size).toBe(GUIDES.length);
    for (const guide of GUIDES) {
      expect(guide.description.length, guide.slug).toBeLessThanOrEqual(160);
      expect(`${guide.metaTitle} | AIScrubber`.length, guide.slug).toBeLessThanOrEqual(75);
    }
  });

  test('sitemap lists every page and guide, with no hash-only task URLs', () => {
    const sitemap = publicFile('sitemap.xml');
    for (const guide of GUIDES) expect(sitemap).toContain(`<loc>https://aiscrubber.poorvithmp.com${guidePath(guide.slug)}</loc>`);
    for (const page of ['/', '/text-scrubber', '/watermark-cleaner', '/image-cleaner', '/docs', '/privacy', '/about', '/guides/']) {
      expect(sitemap).toContain(`<loc>https://aiscrubber.poorvithmp.com${page}</loc>`);
    }
    expect(sitemap).not.toMatch(/<loc>[^<]+#(?:scrub|prompt|watermark|metadata|media)/);
  });

  test('llms.txt links every guide', () => {
    const llms = publicFile('llms.txt');
    for (const guide of GUIDES) expect(llms).toContain(guidePath(guide.slug));
  });
});
