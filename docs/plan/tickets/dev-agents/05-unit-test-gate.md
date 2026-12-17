# 05 — add-code-review-agent, test-gate-agent and unit-test-gate

- **Date:** 2026-12-17
- **Status:** ready
- **Blocked by:** 01 — Installer tracer: add-be-dev-agent, install.mjs and sync-task
- **Source:** docs/spec/dev-agents.md, docs/prd.md

## What to build

Add `gate.mjs changes` to `shared/` (Seam A): given the changed-file list and the App's layer map, it reports each file's layer and the missing-test Verdict (R26).

Add the `add-code-review-agent` Installer, installing `test-gate-agent` (default model `haiku`) with `unit-test-gate`. The gate runs the App's test command from `agent-config.yml`: any red test is FAIL with the failure output quoted verbatim; otherwise it runs `gate.mjs changes` and passes its JSON on. It ends with `PASS`, `WARN` or `FAIL` plus findings.

## Acceptance criteria

- [ ] Seam A test: a domain or application change with no test → FAIL; a presentation- or config-only change with no test → WARN (AC7).
- [ ] Seam A test: a change with tests for its domain files → PASS.
- [ ] Seam B test: `add-code-review-agent` installs `test-gate-agent` and `unit-test-gate`, idempotently.
- [ ] Manual check: a red test yields FAIL with the runner's output unchanged (AC6, gate part).
