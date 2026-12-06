# Decisions

One line each, newest first.

- **2026-12-05** · Repo adopts the workspace repo standard: `AGENTS.md` is the single source of rules; `CLAUDE.md` and `GEMINI.md` point to it.
- **2026-11-29** · Planned (not built): a paid tier with sign-in. Today's code has no accounts or server; see `backlog/`.
- **2026-09-26** · Show a sponsorship prompt after a successful workflow; payment stays voluntary and never gates a result.
- **v3.0.0** · Deliberate contract changes recorded in the migration notes (`tests/release-integrity.test.ts` checks them).
- **Standing** · Zero telemetry; user content never leaves the machine.
- **Standing** · One shared engine for browser, CLI and MCP.
- **Standing** · Deterministic detection only; no LLM calls.
- **Standing** · Minimal dependencies, no native compile, Node 18+.
- **2026-12-06** · The site runs behind the shared site kit (Worker in front of static assets) for maintenance mode, editable text and security headers. Static JS/CSS skip the Worker. The CSP allows only Google Fonts and the GitHub API beyond the kit's own needs.
