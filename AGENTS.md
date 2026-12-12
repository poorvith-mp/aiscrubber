# AIScrubber

A local privacy desk with three surfaces that share one engine: a browser app (`aiscrubber.poorvithmp.com`), a CLI (`aiscrubber`) and an MCP server (`aiscrubber-mcp`). It scrubs secrets and personal data from text, masks prompts so AI answers can be restored, cleans hidden Unicode, strips image metadata and redacts image regions. Nothing a user pastes leaves their machine.

This file is the single source of repo rules for every agent (Antigravity, Gemini, Codex, Claude). `CLAUDE.md` and `GEMINI.md` only point here. Before a non-trivial task, read `docs/overview/architecture.md` and `CONTEXT.md`. Contributor rules: `CONTRIBUTING.md`. Workspace rules (engineer mode, explain before merge) still apply: `../../engineering-system/README.md`.

## The repo

| Folder | What it is |
|---|---|
| `src/lib/scrubCore.js`, `sessionCore.js`, `rulesCore.js` | **The shared engine** (plain JS with `.d.ts`), used by browser, CLI and MCP and shipped in the npm package |
| `src/lib/*.ts` | Browser-side logic: scrub adapter, watermark/Unicode cleaning, metadata, media redaction, prompt masking, batches, exports, sponsorship, navigation |
| `src/components/` | One `*Workspace.tsx` per tool, plus modals |
| `src/workers/text.worker.ts` | Web worker for long text jobs |
| `bin/` | `aiscrubber.js` (CLI), `aiscrubber-mcp.js` (MCP), `lib/` (MCP server, streaming, rules loader, text worker, staged-file check) |
| `packs/` | Rule packs: `devops`, `healthcare`, `india-ids` |
| `public/` | Static guide pages, `_headers`, `llms.txt`, `robots.txt`, `sitemap.xml`, `_kit/content-schema.json` (editable text) |
| `worker/` | Site Worker: `index.js` (CSP, bindings) and `site-kit.js` (verbatim copy from the admin repo) |
| `tests/` | Vitest suites plus `package-smoke.mjs` |
| `docs/` | `overview/`, `checklists/`, `TESTING.md`, assets, old Superpowers plans |
| `backlog/` | Work not done |

## Commandments (breaking one blocks the review)

1. **User content never leaves the machine.** No text, prompt, file, mapping or session key is sent to any server. The only network requests in the browser are Google Fonts, the public GitHub star count and the anonymous visit counter added by the site kit (`edge.poorvithmp.com`, page path and reading time only). None carry user content.
2. **One engine, three surfaces.** Detection and replacement live in `scrubCore.js` / `sessionCore.js` / `rulesCore.js`. Browser, CLI and MCP must give the same output for the same input (`tests/cross-surface.test.ts`). Never fork detection logic into one surface.
3. **Deterministic, not AI.** Detection is regex, checksums (Luhn, Verhoeff) and binary parsing. Never send content to an LLM to decide what's sensitive.
4. **Originals are only revealed on purpose.** Scrub output holds counts, never the restoration dictionary. Masking writes a private key only to an explicitly new path and never overwrites. MCP returns or restores originals only with explicit flags (`tests/output-boundaries.test.ts`).
5. **Round trips are exact.** Mask → unmask restores the original byte for byte, once, without expanding token-looking text (`tests/roundtrip-safety.test.ts`).
6. **Nothing hangs.** CLI and MCP text jobs have deadlines; a pathological regex is killed, and MCP keeps answering other requests (`tests/entrypoint-isolation.test.ts`).
7. **Minimal dependencies, no native builds.** The CLI and MCP install with no compile step and run on Node 18, 20, 22 and 24 (CI matrix).

## Workflow rules
- Tests come with the code, in the same change. See `docs/TESTING.md`.
- A change to the engine or a new detector: `docs/checklists/engine-change.md`. A release: `docs/checklists/release.md`. Worker, CSP or network changes: `docs/checklists/security.md`.
- Files shipped to npm are listed in `package.json` `files`. A new shared runtime file must be added there and covered by `tests/package-smoke.mjs`.
- A change that makes a doc wrong fixes the doc in the same change (`README.md`, guide pages, in-app Docs, `docs/overview/`). New word → `CONTEXT.md`. New decision → `docs/overview/decisions.md`.
- Work on `main`. Plain, short words in every document.

## Easy to get wrong
- **Entropy suppression can hide real secrets** that look like hashes. `inspect --no-suppress` shows everything; keep that escape hatch working.
- **Unicode findings don't prove a model or a vendor watermark.** UI and docs must not claim they do.
- **The Image Cleaner detects C2PA markers; it does not verify C2PA signatures.**
- **`.aiscrub.json` session keys hold originals.** They are git-ignored here; never log or print them.
- **Large files stream** (over 64 MiB automatically). Streaming and in-memory paths must agree (`tests/stream.test.ts`).
- **The sponsorship prompt** appears after a successful workflow (`src/lib/sponsorship.ts`); it must never block or gate the result.
- **`worker/site-kit.js` is a verbatim copy** of the admin repo's `site-kit/site-kit.js`. Never edit it here; change the admin copy and copy it over (`npm run kit:check` in the admin catches drift).
- **Editable text defaults must match the code.** Each `siteText('key', 'fallback')` / `siteList` in a component needs the same key and default in `public/_kit/content-schema.json` (`tests/site-content.test.ts`). Changing visible text means changing both.
- **The CSP is the privacy fence.** Adding an origin to `worker/index.js` is a commandment 1 change: it needs a reason and a doc update. Never add `'unsafe-eval'` or `'unsafe-inline'` for scripts. Security checks: `docs/checklists/security.md`.
- **`spec.md` and `launch.md` are old** (v2.3.0 plan and a superseded launch). Don't treat them as current truth.

## Where to look

| Question | Look in |
|---|---|
| What a word means | `CONTEXT.md` |
| How the pieces fit | `docs/overview/architecture.md` |
| What was decided | `docs/overview/decisions.md` |
| How to test | `docs/TESTING.md` |
| CLI, pre-commit, rule packs, MCP setup (public) | `README.md` |
| Contributor rules | `CONTRIBUTING.md` |
| Release history | `CHANGELOG.md` |
| Work not done | `backlog/` |

## Everyday commands
- `npm run dev`: browser app (Vite).
- `npm test`: Vitest. `npm run test:coverage`: with coverage.
- `npm run build`: type check and Vite build.
- `node tests/package-smoke.mjs`: checks the packed npm package works.
- `node bin/aiscrubber.js scrub "text"` · `node bin/aiscrubber-mcp.js`: run CLI or MCP from source.
- Deploy the site: `npm run build && npx wrangler deploy`. Publish to npm: only when Poorvith asks.
