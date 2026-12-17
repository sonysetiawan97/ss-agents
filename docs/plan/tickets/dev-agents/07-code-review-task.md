# 07 — code-review-task and code-review-agent

- **Date:** 2026-12-17
- **Status:** ready
- **Blocked by:** 03 — Skeleton and framework Code Rules, 05 — add-code-review-agent, test-gate-agent and unit-test-gate
- **Source:** docs/spec/dev-agents.md, docs/prd.md

## What to build

Add `code-review-task` and `code-review-agent` (default model `opus`, read-only), installed by `add-code-review-agent`. The agent judges only the diff against the Code Rules, the Skeleton or framework rules (using the App's `sagara-code-reviewer` checklist as the Skeleton rules), and the dev report's criteria → test map (R28). A broken rule's `Severity` sets the Verdict; a criterion with no test is FAIL; WARN never blocks (R29). It ends with `PASS`, `WARN` or `FAIL` plus findings citing rule IDs.

## Acceptance criteria

- [ ] Manual check: a domain file importing the framework, ORM or HTTP gets FAIL citing `CR-002` (AC9).
- [ ] Manual check: a `Kriteria Penerimaan` line with no mapped test gets FAIL.
- [ ] Manual check: untouched legacy code with rule breaks raises no finding.
- [ ] Seam B test: the Installer installs the agent and skill, idempotently.
