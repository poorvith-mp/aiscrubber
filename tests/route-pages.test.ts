import { describe, expect, test } from 'vitest';
import { chunkFiles, PAGE_MODULES, routeHtml } from '../scripts/route-pages';
import { ROUTES } from '../src/lib/navigation';

const INDEX = `<!doctype html><html><head><title>AIScrubber: Scrub secrets</title>
<meta name="description" content="home" /><meta property="og:title" content="home" /><meta property="og:url" content="https://aiscrubber.poorvithmp.com/" />
<meta name="twitter:title" content="home" /><link rel="canonical" href="https://aiscrubber.poorvithmp.com/" /></head><body><div id="root"></div></body></html>`;

describe('per-page HTML', () => {
  test('carries the page title, description, canonical and preloads', () => {
    const html = routeHtml(INDEX, 'docs', ['assets/Docs-abc.js']);
    expect(html).toContain(`<title>${ROUTES.docs.title}</title>`);
    expect(html).toContain(`<meta name="description" content="${ROUTES.docs.description}"`);
    expect(html).toContain(`<meta property="og:title" content="${ROUTES.docs.title}"`);
    expect(html).toContain('<link rel="canonical" href="https://aiscrubber.poorvithmp.com/docs"');
    expect(html).toContain('<meta property="og:url" content="https://aiscrubber.poorvithmp.com/docs"');
    expect(html).toContain('<link rel="modulepreload" crossorigin href="/assets/Docs-abc.js" />');
  });

  test('every page except home has its own module', () => {
    const views = Object.keys(ROUTES).filter((view) => view !== 'home');
    expect(Object.keys(PAGE_MODULES).sort()).toEqual(views.sort());
  });

  test('preloads a chunk and what it imports, but not the entry', () => {
    const bundle = {
      'page.js': { type: 'chunk', isEntry: false, imports: ['icon.js', 'index.js'] },
      'icon.js': { type: 'chunk', isEntry: false, imports: ['index.js'] },
      'index.js': { type: 'chunk', isEntry: true, imports: [] },
    };
    expect(chunkFiles(bundle, 'page.js')).toEqual(['page.js', 'icon.js']);
  });
});
