# Checklist: release a version

Release, deploy and publish only when Poorvith asks.

1. `main` is clean, matches `origin/main`, and CI is green on all Node versions.
2. Bump `version` in `package.json`; `tests/release-integrity.test.ts` checks the declared version, so update it in the same change.
3. Add a dated `CHANGELOG.md` section. Contract changes go in the migration notes.
4. `npm test`, `npm run test:coverage`, `npm run build`, `node tests/package-smoke.mjs`.
5. Deploy the site: `npx wrangler deploy`; check `aiscrubber.poorvithmp.com` on phone and desktop.
6. Publish to npm (`npm publish`) and check `npx aiscrubber --help` and the MCP server from a clean folder.
7. Tag (`git tag vX.Y.Z && git push --tags`) and update the version shown on poorvithmp.com.
