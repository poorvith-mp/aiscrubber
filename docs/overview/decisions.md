# Decisions

One line each, newest first.

- **2026-12-13** · Landing visuals are product demos (60 fps WebP loops, no 30 fps) instead of the drawn terminal, rule blocks and laptop screenshot. Loops (about 0.8 MB each, 10 MB in all) are committed and served as static files from this site, so no new origin enters the CSP and nothing is sent anywhere. Stills stay in the repo and are the fallback for slow connections, data saver and reduced motion.
- **2026-12-13** · Search data lives in `src/lib/seo.ts` (per-page card, keywords, FAQ) and `src/lib/guides.ts` (question-shaped guides). FAQ text is shown on the page and published as FAQPage data from the same list, so they cannot drift. Guides, the sitemap and `llms.txt` are generated (`npm run guides`) and committed as static HTML so crawlers and AI agents read them without JavaScript; a test fails if they are stale.
- **2026-12-13** · First load: per-page HTML files with `modulepreload` for each page's chunk replace the spinner fallback; JSZip loads only when a ZIP is built; hero entrance motion moves but never hides content, so text and screens count as painted at once.
- **2026-12-13** · Fonts are self-hosted (Latin subset of Figtree and IBM Plex Mono, OFL) instead of Google Fonts: one fewer origin in the CSP and no CSS-then-font request chain on first load.
- **2026-12-12** · Unknown addresses get a real 404: the Worker compares the asset response's ETag with index.html's to tell the single-page fallback from a real file (guides, robots.txt), then serves the shell with status 404 and `noindex`. Docs and Privacy became single scrolling pages; the privacy page now lists exactly what the visit counter sends.
- **2026-12-12** · Pages moved from hash routes to real paths (`/text-scrubber`, `/privacy`, `/docs` ...), by Poorvith's call: shareable, indexable, one title per page. Old `#` links redirect, so launch posts and bookmarks keep working. The name stays AIScrubber; the bracket mark with the purple bar is the logo, favicon and social image.
- **2026-12-12** · Five browser tools became three, by Poorvith's call. Prompt Masker is now the Text Scrubber's Restore a reply tab (same engine, same session key); Metadata Desk and Media Redactor are one Image Cleaner. Old links `#prompt`, `#metadata` and `#media` redirect (`src/lib/navigation.ts`). CLI and MCP commands are unchanged.
- **2026-12-12** · Site redesign modelled on the layout of aave.com (picked by Poorvith from recent.design): white and lavender panels, Figtree, pill buttons, a Products menu in the header, one shared footer. Our own logo, copy and HTML mockups; no reference assets. Landing facts are checked against the code (`src/lib/landing.ts`, `tests/landing.test.ts`). The product name is under review.
- **2026-12-05** · Repo adopts the workspace repo standard: `AGENTS.md` is the single source of rules; `CLAUDE.md` and `GEMINI.md` point to it.
- **2026-11-29** · Planned (not built): a paid tier with sign-in. Today's code has no accounts or server; see `backlog/`.
- **2026-09-26** · Show a sponsorship prompt after a successful workflow; payment stays voluntary and never gates a result.
- **v3.0.0** · Deliberate contract changes recorded in the migration notes (`tests/release-integrity.test.ts` checks them).
- **Standing** · Zero telemetry; user content never leaves the machine.
- **Standing** · One shared engine for browser, CLI and MCP.
- **Standing** · Deterministic detection only; no LLM calls.
- **Standing** · Minimal dependencies, no native compile, Node 18+.
- **2026-12-06** · The site runs behind the shared site kit (Worker in front of static assets) for maintenance mode, editable text and security headers. Static JS/CSS skip the Worker. The CSP allows only Google Fonts and the GitHub API beyond the kit's own needs.
