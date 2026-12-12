// Build step: one HTML file per page (dist/text-scrubber.html, dist/docs.html ...).
// Each is index.html with that page's title, description, social card, keywords and structured data
// (src/lib/seo.ts), plus <link rel="modulepreload"> for the page's own code, so the browser fetches
// it alongside the main script instead of after it. index.html itself gets the home page's data.
// Cloudflare serves /text-scrubber from text-scrubber.html; the dev server keeps using index.html.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { guidePath, guidesForTool, type GuideTool } from '../src/lib/guides';
import { ROUTES, type ToolView } from '../src/lib/navigation';
import { cardUrl, faqJsonLd, ORIGIN, PAGE_SEO } from '../src/lib/seo';

/** The component file that holds each page's code. */
export const PAGE_MODULES: Partial<Record<ToolView, string>> = {
  scrub: 'src/components/ScrubberWorkspace.tsx',
  watermark: 'src/components/WatermarkWorkspace.tsx',
  images: 'src/components/ImageWorkspace.tsx',
  docs: 'src/components/DocsWorkspace.tsx',
  legal: 'src/components/LegalWorkspace.tsx',
  about: 'src/components/AboutWorkspace.tsx',
};

const PERSON_ID = 'https://poorvithmp.com/#person';
const APP_ID = `${ORIGIN}/#app`;
const SITE_ID = `${ORIGIN}/#website`;

const FEATURES = [
  'Text Scrubber: swap API keys, emails, IPs and card numbers for tokens, then restore them in the AI reply',
  'Watermark Cleaner: remove zero-width characters, Unicode tags, odd spaces and look-alike letters',
  'Image Cleaner: remove GPS, EXIF and C2PA metadata and cover private areas',
];

const GUIDE_TOOLS = new Set<string>(['scrub', 'watermark', 'images', 'docs']);

/** schema.org graph for one page. Every page names the site, the app and its author. */
export function pageJsonLd(view: ToolView) {
  const { path, title, description } = ROUTES[view];
  const url = `${ORIGIN}${path}`;
  const seo = PAGE_SEO[view];
  const guides = GUIDE_TOOLS.has(view) ? guidesForTool(view as GuideTool) : [];
  const graph: object[] = [
    { '@type': 'WebSite', '@id': SITE_ID, name: 'AIScrubber', url: `${ORIGIN}/`, inLanguage: 'en', publisher: { '@id': PERSON_ID } },
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: 'Poorvith M P',
      url: 'https://poorvithmp.com',
      sameAs: ['https://github.com/poorvith-mp', 'https://x.com/poorvith_mp', 'https://linkedin.com/in/poorvithmp'],
    },
    {
      '@type': 'WebApplication',
      '@id': APP_ID,
      name: 'AIScrubber',
      url: `${ORIGIN}/`,
      image: cardUrl('og', 'home'),
      applicationCategory: 'SecurityApplication',
      operatingSystem: 'Any modern browser',
      browserRequirements: 'Requires JavaScript. Runs entirely in the browser.',
      description: ROUTES.home.description,
      featureList: FEATURES,
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: { '@id': PERSON_ID },
      sameAs: ['https://github.com/poorvith-mp/aiscrubber', 'https://www.npmjs.com/package/aiscrubber'],
    },
    {
      '@type': view === 'about' ? 'AboutPage' : 'WebPage',
      '@id': `${url}#page`,
      url,
      name: title,
      description,
      isPartOf: { '@id': SITE_ID },
      about: { '@id': APP_ID },
      primaryImageOfPage: { '@type': 'ImageObject', url: cardUrl('og', seo.card), width: 1200, height: 630 },
      ...(guides.length ? { relatedLink: guides.map((guide) => `${ORIGIN}${guidePath(guide.slug)}`) } : {}),
    },
  ];
  if (view !== 'home') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'AIScrubber', item: `${ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: title.split(/[:|]/)[0].trim(), item: url },
      ],
    });
  }
  if (view === 'home' || view === 'docs') {
    graph.push({
      '@type': 'SoftwareSourceCode',
      name: 'aiscrubber',
      codeRepository: 'https://github.com/poorvith-mp/aiscrubber',
      programmingLanguage: 'TypeScript',
      runtimePlatform: 'Node.js',
      license: 'https://opensource.org/licenses/MIT',
      author: { '@id': PERSON_ID },
    });
  }
  if (seo.faqs.length) graph.push(faqJsonLd(seo.faqs, url));
  return { '@context': 'https://schema.org', '@graph': graph };
}

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function setContent(html: string, selector: RegExp, value: string) {
  return html.replace(selector, (tag) => tag.replace(/content="[^"]*"/, `content="${escapeAttr(value)}"`));
}

/** Title, description, URL, social cards, keywords and structured data for one page. */
export function applySeo(indexHtml: string, view: ToolView): string {
  const { path, title, description } = ROUTES[view];
  const seo = PAGE_SEO[view];
  const url = `${ORIGIN}${path}`;
  let html = indexHtml.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(title)}</title>`);
  for (const tag of [/<meta name="title"[^>]*>/, /<meta property="og:title"[^>]*>/, /<meta name="twitter:title"[^>]*>/]) html = setContent(html, tag, title);
  for (const tag of [/<meta name="description"[^>]*>/, /<meta property="og:description"[^>]*>/, /<meta name="twitter:description"[^>]*>/]) html = setContent(html, tag, description);
  html = setContent(html, /<meta property="og:url"[^>]*>/, url);
  html = setContent(html, /<meta property="og:image"[^>]*>/, cardUrl('og', seo.card));
  html = setContent(html, /<meta name="twitter:image"[^>]*>/, cardUrl('x', seo.card));
  for (const tag of [/<meta property="og:image:alt"[^>]*>/, /<meta name="twitter:image:alt"[^>]*>/]) html = setContent(html, tag, seo.cardAlt);
  html = setContent(html, /<meta name="keywords"[^>]*>/, seo.keywords.join(', '));
  html = html.replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${url}"`);
  const jsonLd = JSON.stringify(pageJsonLd(view)).replace(/</g, '\\u003c');
  return html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => `<script type="application/ld+json">${jsonLd}</script>`);
}

/** index.html, rewritten for one page. `preloads` are built asset paths like `assets/Docs-abc.js`. */
export function routeHtml(indexHtml: string, view: ToolView, preloads: string[]): string {
  const html = applySeo(indexHtml, view);
  const links = preloads.map((file) => `    <link rel="modulepreload" crossorigin href="/${file}" />`).join('\n');
  return links ? html.replace('</head>', `${links}\n  </head>`) : html;
}

type Chunk = { type: 'chunk'; fileName: string; isEntry: boolean; facadeModuleId: string | null; imports: string[] };

/** A chunk and the chunks it imports, minus the entry, which index.html already loads. */
export function chunkFiles(bundle: Record<string, { type: string }>, start: string): string[] {
  const seen = new Set<string>();
  const visit = (name: string) => {
    const chunk = bundle[name] as Chunk | undefined;
    if (!chunk || chunk.type !== 'chunk' || chunk.isEntry || seen.has(name)) return;
    seen.add(name);
    chunk.imports.forEach(visit);
  };
  visit(start);
  return [...seen];
}

export function routePages(): Plugin {
  let outDir = 'dist';
  let root = process.cwd();
  return {
    name: 'aiscrubber-route-pages',
    configResolved(config) {
      outDir = config.build.outDir;
      root = config.root;
    },
    // The home page's data, in dev and in the build.
    transformIndexHtml: (html) => applySeo(html, 'home'),
    async writeBundle(_options, bundle) {
      const indexHtml = await readFile(join(root, outDir, 'index.html'), 'utf8');
      for (const [view, module] of Object.entries(PAGE_MODULES) as [ToolView, string][]) {
        const page = Object.values(bundle).find((item) => item.type === 'chunk' && item.facadeModuleId?.replace(/\\/g, '/').endsWith(module));
        if (!page) throw new Error(`route-pages: no chunk for ${module}`);
        const html = routeHtml(indexHtml, view, chunkFiles(bundle, page.fileName));
        await writeFile(join(root, outDir, `${ROUTES[view].path.slice(1)}.html`), html);
      }
    },
  };
}
