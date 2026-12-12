// Build step: one HTML file per page (dist/text-scrubber.html, dist/docs.html ...).
// Each is index.html with that page's title and description, plus <link rel="modulepreload"> for the
// page's own code, so the browser fetches it alongside the main script instead of after it.
// Cloudflare serves /text-scrubber from text-scrubber.html; the dev server keeps using index.html.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { ROUTES, type ToolView } from '../src/lib/navigation';

const ORIGIN = 'https://aiscrubber.poorvithmp.com';

/** The component file that holds each page's code. */
export const PAGE_MODULES: Partial<Record<ToolView, string>> = {
  scrub: 'src/components/ScrubberWorkspace.tsx',
  watermark: 'src/components/WatermarkWorkspace.tsx',
  images: 'src/components/ImageWorkspace.tsx',
  docs: 'src/components/DocsWorkspace.tsx',
  legal: 'src/components/LegalWorkspace.tsx',
  about: 'src/components/AboutWorkspace.tsx',
};

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function setContent(html: string, selector: RegExp, value: string) {
  return html.replace(selector, (tag) => tag.replace(/content="[^"]*"/, `content="${escapeAttr(value)}"`));
}

/** index.html, rewritten for one page. `preloads` are built asset paths like `assets/Docs-abc.js`. */
export function routeHtml(indexHtml: string, view: ToolView, preloads: string[]): string {
  const { path, title, description } = ROUTES[view];
  const url = `${ORIGIN}${path}`;
  let html = indexHtml.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(title)}</title>`);
  html = setContent(html, /<meta name="title"[^>]*>/, title);
  html = setContent(html, /<meta property="og:title"[^>]*>/, title);
  html = setContent(html, /<meta name="twitter:title"[^>]*>/, title);
  html = setContent(html, /<meta name="description"[^>]*>/, description);
  html = setContent(html, /<meta property="og:description"[^>]*>/, description);
  html = setContent(html, /<meta name="twitter:description"[^>]*>/, description);
  html = setContent(html, /<meta property="og:url"[^>]*>/, url);
  html = html.replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${url}"`);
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
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
      root = config.root;
    },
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
