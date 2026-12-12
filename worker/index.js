// AI Scrubber Worker: the shared site kit in front of the static assets.
// `site-kit.js` is a verbatim copy of the admin repo's `site-kit/site-kit.js`. Never edit it here.
//
// CSP: the app only talks to these origins, and none of them ever receives user content.
//   fonts.googleapis.com  Google Fonts stylesheet (index.html)
//   fonts.gstatic.com     Google Fonts files
//   api.github.com        public star count (App.tsx)
// Everything else (the text worker, canvas, blob downloads) is 'self', data: or blob:,
// which the kit already allows. No eval, no wasm, no inline scripts.
import { createSiteKit } from './site-kit.js';
import { NOT_FOUND_META, ROUTES, viewFromPath } from '../src/lib/navigation.ts';

const ORIGIN = 'https://aiscrubber.poorvithmp.com';

const kit = createSiteKit({
  siteId: 'aiscrubber',
  siteName: 'AI Scrubber',
  csp: {
    style: ['https://fonts.googleapis.com'],
    font: ['https://fonts.gstatic.com'],
    connect: ['https://api.github.com'],
  },
});

// Each tool has its own address (/text-scrubber, /docs ...) but one index.html. Link previews
// (X, LinkedIn, WhatsApp) don't run JavaScript, so the right title and description go into the
// HTML here. Anything published from the admin is applied after this by the kit, so it still wins.
function withPageMeta(response, pathname) {
  const view = viewFromPath(pathname);
  if (!view || view === 'home' || typeof HTMLRewriter === 'undefined') return response;
  if (!(response.headers.get('Content-Type') || '').includes('text/html')) return response;
  const { path, title, description } = ROUTES[view];
  const url = `${ORIGIN}${path}`;
  const set = (attribute, value) => ({ element(el) { el.setAttribute(attribute, value); } });
  return new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(title); } })
    .on('meta[name="title"], meta[property="og:title"], meta[name="twitter:title"]', set('content', title))
    .on('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]', set('content', description))
    .on('link[rel="canonical"]', set('href', url))
    .on('meta[property="og:url"]', set('content', url))
    .transform(response);
}

// An address that is neither an app page nor a real file (a guide, robots.txt) gets the app
// shell with a 404 status, so search engines drop it and the app shows "Page not found".
// For a missing file the asset store serves index.html (single-page fallback), so a response
// with the same ETag as index.html means nothing real lives at this address.
async function serve(req, env) {
  const url = new URL(req.url);
  const response = await env.ASSETS.fetch(req);
  if (viewFromPath(url.pathname)) return withPageMeta(response, url.pathname);
  if (!(response.headers.get('Content-Type') || '').includes('text/html')) return response;
  const shell = await env.ASSETS.fetch(new Request(new URL('/', url), { headers: { Accept: 'text/html' } }));
  const tag = response.headers.get('ETag');
  if (!tag || tag !== shell.headers.get('ETag')) return response;
  const headers = new Headers(shell.headers);
  headers.set('Cache-Control', 'no-store');
  headers.delete('ETag');
  const set = (attribute, value) => ({ element(el) { el.setAttribute(attribute, value); } });
  const page = new Response(req.method === 'HEAD' ? null : shell.body, { status: 404, headers });
  response.body?.cancel();
  if (typeof HTMLRewriter === 'undefined') return page;
  return new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(NOT_FOUND_META.title); } })
    .on('meta[name="robots"]', set('content', 'noindex'))
    .on('meta[name="title"], meta[property="og:title"], meta[name="twitter:title"]', set('content', NOT_FOUND_META.title))
    .on('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]', set('content', NOT_FOUND_META.description))
    .on('link[rel="canonical"]', { element(el) { el.remove(); } })
    .transform(page);
}

export default {
  fetch: (req, env, ctx) => kit.handle(req, env, ctx, () => serve(req, env)),
};
