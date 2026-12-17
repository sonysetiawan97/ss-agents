# 06 — coverage-gate

- **Date:** 2026-12-17
- **Status:** done
- **Blocked by:** 05 — add-code-review-agent, test-gate-agent and unit-test-gate
- **Source:** docs/spec/dev-agents.md, docs/prd.md
- **Selesai:** 2026-12-17 · ss-agents@uncommitted
- **Catatan review:** Suggestion (clean:arguments) gate.mjs `coverage` menerima `--pass`/`--warn` tanpa validasi angka; NaN lolos jadi verdict FAIL. Suggestion (clean:tests) test coverage menegaskan percentage dan verdict dalam satu test; pecah per konsep.

## What to build

Add `gate.mjs coverage` (Seam A): it reads a coverage report in lcov (`c8`), clover (PHPUnit) or coverprofile (Go), filters it to the files the Ticket changed in domain and application, and returns JSON with the line-coverage percentage and the Verdict: ≥70 PASS, 50 to below 70 WARN, below 50 FAIL (R27).

Add `coverage-gate` to `test-gate-agent`: it runs the App's coverage command from `agent-config.yml`, then the script, and passes the JSON on unchanged.

## Acceptance criteria

- [ ] Seam A test, each format: 70% → PASS, 69% → WARN, 50% → WARN, 49% → FAIL (AC8).
- [ ] Seam A test: files outside domain and application do not change the percentage.
- [ ] Seam B test: the Installer installs `coverage-gate`, idempotently.
