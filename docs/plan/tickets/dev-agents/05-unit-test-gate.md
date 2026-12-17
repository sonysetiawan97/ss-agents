# 05 — add-code-review-agent, test-gate-agent and unit-test-gate

- **Date:** 2026-12-17
- **Status:** done
- **Blocked by:** 01 — Installer tracer: add-be-dev-agent, install.mjs and sync-task
- **Source:** docs/spec/dev-agents.md, docs/prd.md
- **Selesai:** 2026-12-17 · ss-agents@uncommitted
- **Catatan review:** Suggestion (clean:speculative-generality) gate.mjs `stem` mencocokkan test dari nama file saja, sudah ditandai `shortcut:`; naikkan ke import tracing bila ada false pass.

## What to build

Add `gate.mjs changes` to `shared/` (Seam A): given the changed-file list and the App's layer map, it reports each file's layer and the missing-test Verdict (R26).

Add the `add-code-review-agent` Installer, installing `test-gate-agent` (default model `haiku`) with `unit-test-gate`. The gate runs the App's test command from `agent-config.yml`: any red test is FAIL with the failure output quoted verbatim; otherwise it runs `gate.mjs changes` and passes its JSON on. It ends with `PASS`, `WARN` or `FAIL` plus findings.

## Acceptance criteria

- [x] Seam A test: a domain or application change with no test → FAIL; a presentation- or config-only change with no test → WARN (AC7).
- [x] Seam A test: a change with tests for its domain files → PASS.
- [x] Seam B test: `add-code-review-agent` installs `test-gate-agent` and `unit-test-gate`, idempotently.
- [ ] unverified: Manual check: a red test yields FAIL with the runner's output unchanged (AC6, gate part).
