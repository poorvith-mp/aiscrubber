# Fixes and open questions

Found during the repo-standard pass on 2026-12-05.

## Old planning files at the root
`spec.md` (v2.3.0 plan, links to a retired `WORKFLOW.md` and a local `file:///` path) and `launch.md` (marked superseded) sit at the repo root. Move them to `docs/history/` or delete them so agents don't read them as current.

## Paid tier vs today's rules
The 2026-11-29 plan (closed source, free tier plus Pro subscription, offline-leased CLI/MCP tokens, Workers + D1 backend) would add accounts and a backend, against the zero-telemetry rules here and the MIT licence. If it goes ahead, rewrite commandments 1 and 7, `CONTRIBUTING.md` and the licence in the same change.
