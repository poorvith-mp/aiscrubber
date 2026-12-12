// Renders the static guide pages, the guide index, the sitemap and llms.txt from src/lib/guides.ts.
// Write them with `npm run guides`; tests/guide-pages.test.ts fails if the committed files are stale.
import { GUIDES, guidePath, type Guide } from '../src/lib/guides';
import { ROUTES, type ToolView } from '../src/lib/navigation';
import { cardUrl, faqJsonLd, ORIGIN, PAGE_SEO } from '../src/lib/seo';
import { renderLlmsTxt } from './llms-txt';

const esc = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const TOOL_NAME: Record<Guide['tool'], string> = {
  scrub: 'Text Scrubber',
  watermark: 'Watermark Cleaner',
  images: 'Image Cleaner',
  docs: 'CLI and MCP',
};

const LOGO = '<svg viewBox="0 0 64 64" width="32" height="32" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#1d1c24"/><path d="M24 17h-8v30h8M40 17h8v30h-8" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="22" y="28.5" width="20" height="7" rx="2" fill="#8f88f2"/></svg>';

const PERSON = { '@type': 'Person', '@id': 'https://poorvithmp.com/#person', name: 'Poorvith M P', url: 'https://poorvithmp.com' };

function head({ title, description, url, card, cardAlt, jsonLd }: { title: string; description: string; url: string; card: string; cardAlt: string; jsonLd: object }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${url}" />
<link rel="icon" href="/favicon.ico?v=3" sizes="48x48" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=3" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3" />
<link rel="manifest" href="/site.webmanifest" />
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#111016" media="(prefers-color-scheme: dark)" />
<link rel="preload" href="/fonts/figtree-latin.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/guides/guide.css" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="AIScrubber" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${cardUrl('og', card)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${esc(cardAlt)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:site" content="@poorvith_mp" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${cardUrl('x', card)}" />
<meta name="twitter:image:alt" content="${esc(cardAlt)}" />
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
</head>`;
}

const header = (cta?: { label: string; href: string }) => `<header class="g-head">
  <a class="g-brand" href="/">${LOGO}<span>AIScrubber</span></a>
  <nav aria-label="Main"><a href="/guides/">Guides</a><a href="/docs">Docs</a>${cta ? `<a class="g-btn is-sm" href="${esc(cta.href)}">${esc(cta.label)}</a>` : ''}</nav>
</header>`;

const footer = `<footer class="g-foot">
  <nav aria-label="Tools"><a href="${ROUTES.scrub.path}">Text Scrubber</a><a href="${ROUTES.watermark.path}">Watermark Cleaner</a><a href="${ROUTES.images.path}">Image Cleaner</a><a href="/docs">Docs</a><a href="/guides/">Guides</a><a href="/privacy">Privacy</a><a href="https://github.com/poorvith-mp/aiscrubber">GitHub</a></nav>
  <p>AIScrubber is free and open source (MIT), built by <a href="https://poorvithmp.com">Poorvith M P</a>. Everything runs on your device.</p>
</footer>`;

const faqHtml = (faqs: Guide['faqs']) => faqs.length ? `<section aria-labelledby="faq"><h2 id="faq">Questions</h2>${faqs.map(({ q, a }) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>` : '';

export function renderGuide(guide: Guide): string {
  const url = `${ORIGIN}${guidePath(guide.slug)}`;
  const title = `${guide.metaTitle} | AIScrubber`;
  const cardAlt = PAGE_SEO[(guide.tool === 'docs' ? 'docs' : guide.tool) as ToolView].cardAlt;
  const related = GUIDES.filter((other) => other.slug !== guide.slug).sort((a, b) => Number(b.tool === guide.tool) - Number(a.tool === guide.tool)).slice(0, 4);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${url}#article`,
        headline: guide.title,
        description: guide.description,
        url,
        image: cardUrl('og', guide.card),
        dateModified: guide.updated,
        inLanguage: 'en',
        author: PERSON,
        publisher: PERSON,
        isPartOf: { '@type': 'WebSite', '@id': `${ORIGIN}/#website`, name: 'AIScrubber', url: `${ORIGIN}/` },
        about: { '@id': `${ORIGIN}/#app` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'AIScrubber', item: `${ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: `${ORIGIN}/guides/` },
          { '@type': 'ListItem', position: 3, name: guide.metaTitle, item: url },
        ],
      },
      ...(guide.faqs.length ? [faqJsonLd(guide.faqs, url)] : []),
    ],
  };
  return `${head({ title, description: guide.description, url, card: guide.card, cardAlt, jsonLd })}
<body>
${header(guide.cta)}
<main class="g-main">
<nav class="g-crumbs" aria-label="Breadcrumb"><a href="/">AIScrubber</a> / <a href="/guides/">Guides</a></nav>
<article>
<p class="g-tool">${esc(TOOL_NAME[guide.tool])}</p>
<h1>${esc(guide.title)}</h1>
<p class="g-lede">${esc(guide.intro)}</p>
<p><a class="g-btn" href="${esc(guide.cta.href)}">${esc(guide.cta.label)}</a> <span class="g-note">Free. Nothing is uploaded.</span></p>
<h2>Steps</h2>
<ol class="g-steps">${guide.steps.map((step) => `<li><strong>${esc(step.title)}</strong><span>${esc(step.body)}</span></li>`).join('')}</ol>
${guide.example ? `<h2>Example</h2><figure class="g-example"><figcaption>${esc(guide.example.label)}</figcaption><div><p>Before</p><pre>${esc(guide.example.before)}</pre></div><div><p>After</p><pre>${esc(guide.example.after)}</pre></div></figure>` : ''}
${guide.code ? `<h2>${esc(guide.code.label)}</h2><pre class="g-code"><code>${esc(guide.code.text)}</code></pre>` : ''}
${(guide.sections ?? []).map((section) => `<h2>${esc(section.title)}</h2><p>${esc(section.body)}</p>`).join('\n')}
<h2>Limitations</h2>
<p>${esc(guide.limits)}</p>
${faqHtml(guide.faqs)}
<aside class="g-cta"><h2>${esc(TOOL_NAME[guide.tool])}</h2><p>Runs in your browser. No account, no upload.</p><a class="g-btn" href="${esc(guide.cta.href)}">${esc(guide.cta.label)}</a></aside>
<p class="g-updated">Written by <a href="https://poorvithmp.com">Poorvith M P</a>, who builds AIScrubber. Updated <time datetime="${guide.updated}">${guide.updated}</time>.</p>
</article>
<section class="g-related" aria-labelledby="related"><h2 id="related">Related guides</h2><ul>${related.map((other) => `<li><a href="${guidePath(other.slug)}">${esc(other.title)}</a></li>`).join('')}</ul></section>
</main>
${footer}
</body>
</html>
`;
}

export function renderIndex(): string {
  const url = `${ORIGIN}/guides/`;
  const description = 'Step-by-step guides: remove API keys before pasting into ChatGPT, scrub logs, remove GPS from photos, clean hidden characters and block secrets at commit time.';
  const groups: Array<[Guide['tool'], string]> = [['scrub', 'Text and code'], ['images', 'Photos and screenshots'], ['watermark', 'Text copied from AI'], ['docs', 'Terminal, Git and AI editors']];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', '@id': `${url}#page`, name: 'AIScrubber guides', description, url, isPartOf: { '@id': `${ORIGIN}/#website` } },
      { '@type': 'ItemList', itemListElement: GUIDES.map((guide, i) => ({ '@type': 'ListItem', position: i + 1, url: `${ORIGIN}${guidePath(guide.slug)}`, name: guide.title })) },
    ],
  };
  return `${head({ title: 'Guides: keep secrets and personal data out of AI | AIScrubber', description, url, card: 'home', cardAlt: PAGE_SEO.home.cardAlt, jsonLd })}
<body>
${header({ label: 'Open the tools', href: '/' })}
<main class="g-main">
<h1>Guides</h1>
<p class="g-lede">Short, practical answers to the questions people ask before they paste something into an AI or share a file. Each one ends in a free tool that runs on your device.</p>
${groups.map(([tool, label]) => `<section class="g-group"><h2>${esc(label)}</h2><ul class="g-cards">${GUIDES.filter((guide) => guide.tool === tool).map((guide) => `<li><a href="${guidePath(guide.slug)}"><strong>${esc(guide.title)}</strong><span>${esc(guide.description)}</span></a></li>`).join('')}</ul></section>`).join('\n')}
</main>
${footer}
</body>
</html>
`;
}

export function renderSitemap(): string {
  const views: Array<[ToolView, string, string]> = [
    ['home', '1.0', 'weekly'], ['scrub', '0.9', 'monthly'], ['watermark', '0.9', 'monthly'], ['images', '0.9', 'monthly'],
    ['docs', '0.7', 'monthly'], ['legal', '0.4', 'yearly'], ['about', '0.5', 'yearly'],
  ];
  const image = (name: string) => `<image:image><image:loc>${cardUrl('og', name)}</image:loc></image:image>`;
  const rows = [
    ...views.map(([view, priority, freq]) => `  <url><loc>${ORIGIN}${ROUTES[view].path}</loc><lastmod>2026-12-13</lastmod><changefreq>${freq}</changefreq><priority>${priority}</priority>${image(PAGE_SEO[view].card)}</url>`),
    `  <url><loc>${ORIGIN}/guides/</loc><lastmod>2026-12-13</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
    ...GUIDES.map((guide) => `  <url><loc>${ORIGIN}${guidePath(guide.slug)}</loc><lastmod>${guide.updated}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority>${image(guide.card)}</url>`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows.join('\n')}
</urlset>
`;
}

/** Every generated file, relative to public/. */
export function guideFiles(): Record<string, string> {
  return {
    'guides/index.html': renderIndex(),
    'sitemap.xml': renderSitemap(),
    'llms.txt': renderLlmsTxt(),
    ...Object.fromEntries(GUIDES.map((guide) => [`guides/${guide.slug}/index.html`, renderGuide(guide)])),
  };
}
