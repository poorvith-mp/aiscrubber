# Checklist: security

Run this before a release, after changing `worker/`, `wrangler.jsonc`, `index.html` or anything that makes a network request.

1. **No new network destinations.** `git grep -nE "fetch\(|new WebSocket|sendBeacon|https?://" src index.html` shows only links, demo text, Google Fonts and the GitHub star count. A new origin needs a reason, an entry in the `worker/index.js` CSP, and updates to the Legal page and `docs/overview/architecture.md`.
2. **CSP stays strict.** No `'unsafe-eval'` and no `'unsafe-inline'` in `script-src`. No inline `<script>` in `index.html` except `type="application/ld+json"` data. `tests/site-worker.test.ts` checks the headers.
3. **Kit copy is verbatim.** `worker/site-kit.js` matches the admin repo's `site-kit/site-kit.js` (`npm run kit:check` in the admin).
4. **Published text is text.** Components render `siteText` values as React text, never with `dangerouslySetInnerHTML`.
5. **Dependencies.** `npm audit --omit=dev` is clean. Run `npm audit fix` (no `--force`) and note anything left that needs a major upgrade.
6. **No secrets in the repo.** `git grep -nIE "sk-(live|proj|ant)-|ghp_|github_pat_|AKIA|BEGIN .*PRIVATE KEY|rzp_live_"` shows only synthetic demo and test values. No `.env`, `.dev.vars` or `*.aiscrub.json` is tracked.
7. **Live check.** `npx wrangler dev --port 8702`, open the app, run a scrub, and confirm the console shows no CSP violations and the network tab shows only the origins in step 1. After deploy: `curl -sI https://aiscrubber.poorvithmp.com/` shows HSTS, `nosniff`, `X-Frame-Options: DENY` and the CSP.
