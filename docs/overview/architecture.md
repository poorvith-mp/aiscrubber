# Architecture

What runs where today.

```
                    ┌──────────── shared engine (src/lib/*Core.js) ────────────┐
Browser app ── src/lib/scrub.ts adapter ─┐                                     │
CLI ─────────── bin/aiscrubber.js ───────┼── scrubCore · sessionCore · rulesCore
MCP server ──── bin/aiscrubber-mcp.js ───┘                                     │
                    └──────────────────────────────────────────────────────────┘
```

## Browser app
React 19 + Vite + Tailwind 4, built to `dist/` and served by Cloudflare Workers static assets (`wrangler.jsonc`, worker `aiscrubber`, SPA fallback) at `aiscrubber.poorvithmp.com`. Workspaces: Home, Text Scrubber (paste, files, restore a reply), Watermark Cleaner, Image Cleaner, Docs, About, Legal. Each page has a real path: `/text-scrubber`, `/watermark-cleaner`, `/image-cleaner`, `/docs`, `/privacy`, `/about` (`ROUTES` in `src/lib/navigation.ts`, which also holds each page's title and description). Old hash links (`/#scrub`, and `#prompt`, `#metadata`, `#media` from the merged tools) redirect to them on load. The build also writes one HTML file per page (`dist/text-scrubber.html` and so on, from `scripts/route-pages.ts`): each carries its page's title and description and `modulepreload`s that page's code chunk, so a tool page downloads in parallel and there is no loading spinner. Fonts (Figtree, IBM Plex Mono, Latin subset) are self-hosted in `public/fonts/`. The right-click menu (`SiteContextMenu.tsx`) leaves text fields, links and images to the browser. Long jobs run in `src/workers/text.worker.ts`. Guide pages in `public/guides/` are generated from `src/lib/guides.ts` with `npm run guides` (also writes `sitemap.xml` and `llms.txt`); edit the data, not the HTML. Each page's social cards live in `public/social/og` (1200x630) and `public/social/x` (1200x600), mapped in `src/lib/seo.ts`; tool pages show their FAQ (`ToolFaq.tsx`) from the same file that feeds the FAQPage data. Off-site discovery work is tracked in `docs/checklists/discovery.md`. The landing page shows product demos (`DemoLoop.tsx`): the Text Scrubber on the hero laptop, before and after under the stats, the CLI in the night panel (black cut) and custom rules in the rules panel. Each starts as a still from `public/media/` (light or dark, desktop or mobile cut at 767px) and plays a 60 fps loop on fast connections, with a pause button; slow, data-saver and reduced-motion visitors keep the still (`src/lib/demoMedia.ts`). The loops sit beside the stills (`<theme>-60fps.webp`) and every `/media/*` file is served as static files that skip the Worker, with a 7-day cache (`_headers`); the CSP is unchanged. The phone shows a real Image Cleaner screen from `public/hero/`; `node scripts/hero-screens.mjs <dev-server-url>` captures it again after a UI change. The feedback form opens a `mailto:` to contact@poorvithmp.com (`src/lib/feedback.ts`); the site sends and stores nothing. HTML cache rules (`no-transform`) in `public/_headers`; security headers come from the site Worker.

## Site Worker (`worker/`)
`worker/index.js` puts the shared **site kit** (`worker/site-kit.js`, a verbatim copy of the admin repo's `site-kit/site-kit.js`; never edit it here) in front of the static assets. `run_worker_first: ["/*", "!/assets/*"]`: HTML, guides, `robots.txt` and images go through it; hashed JS/CSS in `/assets/` skip it. Before the kit runs, `worker/index.js` writes the page's own title, description and canonical URL into the HTML for each tool path, because link previews don't run JavaScript. Titles published from the admin (`page:<path>:title`) are applied after it and win.

```
request ─► kit.handle ─► maintenance / coming soon (503) · blocked country (451)
                      └► env.ASSETS ─► HTML: [data-cms] text, <title>, #__site_content JSON ─► security headers + CSP
```

- Settings and published text come from KV `SITE_KV` (read only; the admin writes it). KV down means "live, nothing published".
- `ANALYTICS_DB` (D1) gets daily crawler and AI agent counts only. No IPs, no user content.
- CSP: `'self'` plus `api.github.com` (star count). Fonts are self-hosted in `public/fonts/` (Latin subset, preloaded). The text worker and blob URLs are `'self'`/`blob:`. No `unsafe-eval`, no wasm, no inline scripts. The kit also allows `https://edge.poorvithmp.com`, used only if the admin sets a tracker key.
- Editable text: `public/_kit/content-schema.json` lists every key and its default. Components read it with `siteText(key, fallback)` / `siteList(key, fallback)` (`src/lib/siteText.ts`). Fallbacks are the text in code, so with nothing published the site is unchanged. `tests/site-content.test.ts` fails when a schema default and the code drift.

## CLI (`bin/aiscrubber.js`)
Commands include `scrub`, `inspect`, mask/restore and a staged-file `check` for pre-commit. Files over 64 MiB stream (`bin/lib/streamScrub.js`). Text jobs run in a worker with a deadline (`runTextJob.js`, `textWorker.js`). Rules from `.aiscrubrc.json` and packs (`rulesLoader.js`).

## MCP server (`bin/aiscrubber-mcp.js`, `bin/lib/mcpServer.js`)
Tools: `scrub_text`, `inspect_content`, `mask_prompt`, `unmask_response`, `clean_ai_watermarks`, `reload_rules`. Originals are only returned or restored with explicit flags.

## npm package
`package.json` `files`: `bin/`, `packs/`, the three engine files and their `.d.ts`, README, LICENSE, logo. `tests/package-smoke.mjs` packs and runs it.

## CI
`.github/workflows/ci.yml` on pushes to `main`: Node 18, 20, 22, 24 → `npm ci`, `npm test`, coverage, build, package smoke test.
