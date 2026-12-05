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
React 19 + Vite + Tailwind 4, built to `dist/` and served by Cloudflare Workers static assets (`wrangler.jsonc`, worker `aiscrubber`, SPA fallback) at `aiscrubber.poorvithmp.com`. Workspaces: Home, Text Scrubber, Prompt Masker, Unicode Cleaner, Metadata Desk, Media Redactor, Docs, About, Legal. Long jobs run in `src/workers/text.worker.ts`. Static guide pages live in `public/guides/`. Security headers in `public/_headers`.

## CLI (`bin/aiscrubber.js`)
Commands include `scrub`, `inspect`, mask/restore and a staged-file `check` for pre-commit. Files over 64 MiB stream (`bin/lib/streamScrub.js`). Text jobs run in a worker with a deadline (`runTextJob.js`, `textWorker.js`). Rules from `.aiscrubrc.json` and packs (`rulesLoader.js`).

## MCP server (`bin/aiscrubber-mcp.js`, `bin/lib/mcpServer.js`)
Tools: `scrub_text`, `inspect_content`, `mask_prompt`, `unmask_response`, `clean_ai_watermarks`, `reload_rules`. Originals are only returned or restored with explicit flags.

## npm package
`package.json` `files`: `bin/`, `packs/`, the three engine files and their `.d.ts`, README, LICENSE, logo. `tests/package-smoke.mjs` packs and runs it.

## CI
`.github/workflows/ci.yml` on pushes to `main`: Node 18, 20, 22, 24 → `npm ci`, `npm test`, coverage, build, package smoke test.
