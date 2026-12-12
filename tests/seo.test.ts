import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { applySeo, pageJsonLd } from '../scripts/route-pages';
import { HOME_FAQS } from '../src/lib/landing';
import { ROUTES, type ToolView } from '../src/lib/navigation';
import { PAGE_SEO, TOOL_FAQS } from '../src/lib/seo';

const VIEWS = Object.keys(ROUTES) as ToolView[];
const pngSize = (file: string) => { const b = fs.readFileSync(file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const INDEX = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');

describe('page search data', () => {
  test.each(VIEWS)('%s has an Open Graph card (1200x630) and an X card (1200x600)', (view) => {
    const { card } = PAGE_SEO[view];
    expect(pngSize(path.join(process.cwd(), 'public', 'social', 'og', `${card}.png`))).toEqual([1200, 630]);
    expect(pngSize(path.join(process.cwd(), 'public', 'social', 'x', `${card}.png`))).toEqual([1200, 600]);
  });

  test.each(VIEWS)('%s HTML carries its own title, card, keywords and structured data', (view) => {
    const html = applySeo(INDEX, view);
    const seo = PAGE_SEO[view];
    expect(html).toContain(`<title>${ROUTES[view].title}</title>`);
    expect(html).toContain(`<meta property="og:image" content="https://aiscrubber.poorvithmp.com/social/og/${seo.card}.png" />`);
    expect(html).toContain(`<meta name="twitter:image" content="https://aiscrubber.poorvithmp.com/social/x/${seo.card}.png" />`);
    expect(html).toContain(`<meta name="keywords" content="${seo.keywords.join(', ')}" />`);
    const block = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? '';
    const graph = JSON.parse(block)['@graph'] as Array<Record<string, unknown>>;
    expect(graph.some((node) => node['@type'] === 'WebApplication')).toBe(true);
    expect(graph.filter((node) => node['@type'] === 'FAQPage')).toHaveLength(seo.faqs.length ? 1 : 0);
  });

  test('FAQ structured data is the same text the page shows', () => {
    expect(PAGE_SEO.home.faqs).toBe(HOME_FAQS);
    expect(PAGE_SEO.scrub.faqs).toBe(TOOL_FAQS.scrub);
    const faq = pageJsonLd('images')['@graph'].find((node) => (node as { '@type': string })['@type'] === 'FAQPage') as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> };
    expect(faq.mainEntity.map((item) => item.name)).toEqual(TOOL_FAQS.images.map((item) => item.q));
    expect(faq.mainEntity.map((item) => item.acceptedAnswer.text)).toEqual(TOOL_FAQS.images.map((item) => item.a));
  });

  test('keyword lists stay short (stuffing hurts)', () => {
    for (const view of VIEWS) expect(PAGE_SEO[view].keywords.length, view).toBeLessThanOrEqual(8);
  });
});
