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
React 19 + Vite + Tailwind 4, built to `dist/` and served by Cloudflare Workers static assets (`wrangler.jsonc`, worker `aiscrubber`, SPA fallback) at `aiscrubber.poorvithmp.com`. Workspaces: Home, Text Scrubber, Prompt Masker, Unicode Cleaner, Metadata Desk, Media Redactor, Docs, About, Legal. Long jobs run in `src/workers/text.worker.ts`. Static guide pages live in `public/guides/`. HTML cache rules (`no-transform`) in `public/_headers`; security headers come from the site Worker.

## Site Worker (`worker/`)
`worker/index.js` puts the shared **site kit** (`worker/site-kit.js`, a verbatim copy of the admin repo's `site-kit/site-kit.js`; never edit it here) in front of the static assets. `run_worker_first: ["/*", "!/assets/*"]`: HTML, guides, `robots.txt` and images go through it; hashed JS/CSS in `/assets/` skip it.

```
request ─► kit.handle ─► maintenance / coming soon (503) · blocked country (451)
                      └► env.ASSETS ─► HTML: [data-cms] text, <title>, #__site_content JSON ─► security headers + CSP
```

- Settings and published text come from KV `SITE_KV` (read only; the admin writes it). KV down means "live, nothing published".
- `ANALYTICS_DB` (D1) gets daily crawler and AI agent counts only. No IPs, no user content.
- CSP: `'self'` plus Google Fonts (`fonts.googleapis.com` style, `fonts.gstatic.com` font) and `api.github.com` (star count). The text worker and blob URLs are `'self'`/`blob:`. No `unsafe-eval`, no wasm, no inline scripts. The kit also allows `https://edge.poorvithmp.com`, used only if the admin sets a tracker key.
- Editable text: `public/_kit/content-schema.json` lists every key and its default. Components read it with `siteText(key, fallback)` / `siteList(key, fallback)` (`src/lib/siteText.ts`). Fallbacks are the text in code, so with nothing published the site is unchanged. `tests/site-content.test.ts` fails when a schema default and the code drift.

## CLI (`bin/aiscrubber.js`)
Commands include `scrub`, `inspect`, mask/restore and a staged-file `check` for pre-commit. Files over 64 MiB stream (`bin/lib/streamScrub.js`). Text jobs run in a worker with a deadline (`runTextJob.js`, `textWorker.js`). Rules from `.aiscrubrc.json` and packs (`rulesLoader.js`).

## MCP server (`bin/aiscrubber-mcp.js`, `bin/lib/mcpServer.js`)
Tools: `scrub_text`, `inspect_content`, `mask_prompt`, `unmask_response`, `clean_ai_watermarks`, `reload_rules`. Originals are only returned or restored with explicit flags.

## npm package
`package.json` `files`: `bin/`, `packs/`, the three engine files and their `.d.ts`, README, LICENSE, logo. `tests/package-smoke.mjs` packs and runs it.

## CI
`.github/workflows/ci.yml` on pushes to `main`: Node 18, 20, 22, 24 → `npm ci`, `npm test`, coverage, build, package smoke test.
