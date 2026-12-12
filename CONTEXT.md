# Words we use

**Engine.** The shared detection, replacement and session code used by every surface.
- Lives in: `src/lib/scrubCore.js`, `sessionCore.js`, `rulesCore.js`.

**Surface.** One way to use the engine: browser app, CLI, or MCP server.

**Detector.** A built-in rule that finds one kind of sensitive value (API key prefix, email, IP, card number, ID number).
- Lives in: `detectorDefinitions` in `scrubCore.js`. Checksums: `isLuhnValid`, `isVerhoeffValid`.

**Entropy filter.** Suppresses random-looking strings that are probably hashes, not secrets.
- Lives in: `applyEntropyFilters`, `calculateShannonEntropy`. Off with `--no-suppress`.

**Scrub.** Replace detected values with stable tokens. One-way: no restoration data in the output.

**Token.** The placeholder that replaces a value (stable within a run, so the same value gets the same token).

**Mask / unmask.** Scrub a prompt and save a session key so an AI answer's tokens can be restored to the originals.
- Lives in: `sessionCore.js`; browser `PromptEnhancerWorkspace.tsx`; MCP `mask_prompt`, `unmask_response`.

**Session key.** The private `.aiscrub.json` file mapping tokens to originals. Never share or log it.

**Custom rule / allowlist.** User-defined patterns to catch or to ignore.
- Lives in: `rulesCore.js`; `.aiscrubrc.json`; MCP `reload_rules`.

**Rule pack.** A ready set of custom rules for a domain.
- Lives in: `packs/devops.json`, `healthcare.json`, `india-ids.json`.

**Inspect.** Report findings without changing the text (`inspect`, MCP `inspect_content`).

**Unicode clean (watermark clean).** Remove zero-width characters, tag-plane tokens, odd spaces and confusables.
- Lives in: `src/lib/watermark.ts`, `WatermarkWorkspace.tsx`; MCP `clean_ai_watermarks`.
- Not: proof of which model wrote the text.

**Image Cleaner.** One browser tool for images: inspect and strip EXIF, GPS, PNG text and C2PA markers from JPEG, PNG, WebP, and burn blur, pixelation or blackout regions into the exported copy. Replaced the Metadata Desk and Media Redactor in December 2026.
- Lives in: `src/lib/metadata.ts`, `src/lib/mediaRedact.ts`, `ImageWorkspace.tsx`.

**Restore a reply.** The Text Scrubber tab that puts original values back into an AI answer using the session key. Replaced the Prompt Masker in December 2026; CLI `mask` / `unmask` are unchanged.
- Lives in: `RestorePanel.tsx`, `src/lib/sessionCore.js`.

**Text job / batch.** A long or multi-file text run, done in a worker with a deadline.
- Lives in: `src/lib/textJob.ts`, `textBatch.ts`, `src/workers/text.worker.ts`, `bin/lib/runTextJob.js`, `textWorker.js`.

**Staged check.** The pre-commit gate that scans staged git changes.
- Lives in: `bin/lib/checkCommand.js`.

**Cleaning profile.** A preset of which detectors and cleaners are on.
- Lives in: `src/lib/cleaningProfiles.ts`.

**Site kit.** The shared Worker module in front of the site: 503/451 pages, published text, security headers and CSP. A verbatim copy of the admin repo's `site-kit/site-kit.js`.
- Lives in: `worker/site-kit.js` (never edit), `worker/index.js`.

**Site text.** Marketing text Poorvith can edit from the admin. Keys and defaults are in `public/_kit/content-schema.json`; components read them with `siteText(key, fallback)`.
- Lives in: `src/lib/siteText.ts`, `public/_kit/content-schema.json`.
