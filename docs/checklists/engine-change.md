# Checklist: change the engine or add a detector

1. Change only the shared engine files (`src/lib/scrubCore.js`, `sessionCore.js`, `rulesCore.js`) and their `.d.ts`. Don't add detection logic in a surface.
2. New detector: add it to `detectorDefinitions` with an id, pattern and, where possible, a checksum or context check to cut false positives.
3. Tests: true positives, near misses, checksum failures, entropy interaction.
4. Run `cross-surface`, `roundtrip-safety` and `output-boundaries`: browser, CLI and MCP must agree, round trips stay exact, no originals leak.
5. Check the streaming path for large inputs (`tests/stream.test.ts`).
6. A new shared file: add it to `package.json` `files` and run `node tests/package-smoke.mjs`.
7. Update `README.md` (what it detects) and the in-app Docs; add a `CHANGELOG.md` line.
8. `npm test && npm run build`.
