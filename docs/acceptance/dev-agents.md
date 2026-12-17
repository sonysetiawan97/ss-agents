# Acceptance run: dev agents

- **Date:** 2026-12-17
- **Fixture:** `test/fixture-project` copied to a temp dir (a `project-workflow` Project shape), Installers run from this repo.
- **Limit:** this run had no real Agents and no `node-bono` App checkout, so criteria that need Agent judgment are recorded `unverified` with the static evidence found. Run them by hand with `dev-loop` in a real Project; file any failure as its own ticket.

| AC | Result | How checked |
|----|--------|-------------|
| 1 | passed | Ran the three Installers in order. Wrote 4 Agents under `.claude/agents/`, 7 skills under `skills/`, `docs/code-rules/` with `cr-001`..`cr-012` (plus `cr-013`, `precedence.md`, `framework/`, `skeleton/`), `agent-config.yml`, `scripts/gate.mjs` and the `AGENTS.md` rows. Second run: `Ditulis: -`. Also `test/install.test.mjs`. |
| 2 | passed | Installer on an empty dir: `docs/project.md tidak ada: jalankan project-setup dulu.`, exit 1. |
| 3 | passed | `add-dev-loop` first: `Jalankan dulu: add-be-dev-agent, add-code-review-agent.` After only `add-be-dev-agent`: `Jalankan dulu: add-code-review-agent.` Exit 1 both. |
| 4 | unverified | Needs real Agents. `dev-loop` steps 1 and 9 re-list eligible Tickets after each commit; `dev-commit` makes the two commits. |
| 5 | unverified | Needs real Agents. `sync-task` and `dev-loop` step 1 pick only `todo` Tickets whose blockers are `done` (read, not run). |
| 6 | unverified | Needs real Agents. `dev-loop` step 6 skips step 7 on a test-gate FAIL (read, not run). |
| 7 | passed | `test/gate.test.mjs`: domain or application change without a test is FAIL; presentation or config only is WARN. WARN still commits per `dev-loop` step 9 (read). |
| 8 | passed | `test/gate.test.mjs`: 70 PASS, 69 WARN, 50 WARN, 49 FAIL for lcov, clover and coverprofile. |
| 9 | unverified | Needs a reviewing Agent. `cr-002-domain-pure.md` makes a framework, ORM or HTTP import in domain a FAIL, and `code-review-task` cites rule IDs. |
| 10 | unverified | Needs real Agents. `dev-loop` step 8 and Halt section set `blocked`, add `Komentar`, stop the run (read, not run). |
| 11 | unverified | Needs real Agents. `dev-loop` step 3 suggests `feat/<ticket-id>-<slug>` and creates it only after the user agrees (read, not run). |
| 12 | unverified | Needs real Agents. `dev-loop` step 3 checks a clean App and Project tree and a green suite before step 4 claims (read, not run). |
| 13 | unverified | Needs real Agents. `dev-commit` and its `commit-message.txt` template carry the trailers; nothing pushes (read, not run). |
| 14 | passed | `implement-task` step 3 and `code-review-task` step 3 both list `docs/code-rules/` and read every `cr-*.md` present, with "never rely on rule names from memory". No skill hardcodes a rule file list, so deleting or adding a file changes both with no skill edited. One mention of `CR-010` in `implement-task` step 8 is a pointer, not a list. |

`node --test`: 33 pass, 0 fail, including the drift test.
