# Testing

| Command | Covers | State (2026-12-05) |
|---|---|---|
| `npm test` | All `tests/*.test.ts` with Vitest | 27 files, 143 tests, all pass |
| `npm run test:coverage` | Same, with coverage | CI runs it |
| `npm run build` | Type check and Vite build | Passes |
| `node tests/package-smoke.mjs` | Packs the npm package and runs it | Passes |

Key suites: `scrub`, `roundtrip-safety`, `cross-surface`, `output-boundaries`, `entrypoint-isolation`, `stream`, `entropy-filters` (with `fixtures/entropy-corpus.txt`), `mcp-rules`, `metadata`, `media-redact`, `watermark`, `release-integrity`.

## Rules
- A new detector: tests for true positives, near misses that must not match, and checksum failures.
- An engine change: run `cross-surface` and `roundtrip-safety`; browser, CLI and MCP must agree.
- Anything that writes files: test that it never overwrites and never leaks a session key.
- Use synthetic secrets only (fake keys, test card numbers). Never paste a real one into a fixture.
- UI changes: check phone and desktop before calling them done.
