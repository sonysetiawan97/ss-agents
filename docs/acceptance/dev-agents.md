# Acceptance run: dev agents

- **Date:** 2026-12-17
- **Fixture:** `test/fixture-project` copied to a temp dir (a `project-workflow` Project shape), Installers run from this repo.
- **Limit:** this run had no real Agents and no `node-bono` App checkout, so criteria that need Agent judgment are recorded `unverified` with the static evidence found. Run them by hand with `dev-loop` in a real Project; file any failure as its own ticket.

| AC | Result | How checked |
|----|--------|-------------|
| 1 | passed | Ran the three Installers in order. Wrote 4 Agents under `.claude/agents/`, 7 skills under `skills/`, `docs/code-rules/` with `cr-001`..`cr-012` (plus `cr-013`, `precedence.md`, `framework/`, `skeleton/`), `agent-config.yml`, `scripts/gate.mjs` and the `AGENTS.md` rows. Second run: `Ditulis: -`. Also `test/install.test.mjs`. |
| 2 | passed | Installer on an empty dir: `docs/project.md tidak ada: jalankan project-setup dulu.`, exit 1. |
| 3 | passed | `add-dev-loop` first: `Jalankan dulu: add-be-dev-agent, add-code-review-agent.` After only `add-be-dev-agent`: `Jalankan dulu: add-code-review-agent.` Exit 1 both. |
| 4 | passed | Real run (see below): `dev-loop max=2` on a `node-bono`-style App, two Tickets, the second blocked by the first. Both ended `done`, two commits each (App + Project), in order. |
| 5 | passed | Real run: T1 claimed; T2 (blocker `todo`) and T3 (blocker `in-progress`) were not claimed. After T1 committed, only T2 was eligible. |
| 6 | passed | Real run: T1's first test-gate was `FAIL`, so `code-review-agent` was not dispatched; it ran only after the gates passed. |
| 7 | passed | `test/gate.test.mjs`: domain or application change without a test is FAIL; presentation or config only is WARN. WARN still commits per `dev-loop` step 9 (read). |
| 8 | passed | `test/gate.test.mjs`: 70 PASS, 69 WARN, 50 WARN, 49 FAIL for lcov, clover and coverprofile. |
| 9 | passed | Real run: a domain file importing `node:http` got `FAIL` citing `CR-002` (with `CR-012`, `CR-007`, `CR-011`); an unmapped criterion got `FAIL` `KRITERIA`; untouched legacy `report.js` (also importing `node:http`) raised no finding. |
| 10 | partial | Real run: an Agent `HALT` (`refundOrder` missing from `contracts/`) set the Ticket `blocked` with a dated `Komentar`, changed no code, committed nothing, and the next Ticket stayed `todo`. The third-`FAIL` counter was not reproduced: no Agent kept failing. One `FAIL` then `PASS` ran (Fix Round 1 in `Komentar`). |
| 11 | walkthrough | Ran `dev-loop` step 3 by hand: on `main` the App branch is protected, the offer `feat/f-01-01-api-01-buat-pesanan` is shown, nothing is claimed without agreement. The user prompt was played by the orchestrator, not a person. |
| 12 | passed | Ran `dev-loop` step 3 by hand: a stray file in the App repo is caught; a red suite (`2 !== 3`) is caught before any claim, the Ticket stays `todo`. |
| 13 | passed | Real run: App and Project commits carry `Tiket:`, `ID-Project:` and `Co-Authored-By:`; the sandbox repos have no remote and nothing was pushed. |
| 14 | passed | `implement-task` step 3 and `code-review-task` step 3 both list `docs/code-rules/` and read every `cr-*.md` present, with "never rely on rule names from memory". No skill hardcodes a rule file list, so deleting or adding a file changes both with no skill edited. One mention of `CR-010` in `implement-task` step 8 is a pointer, not a list. |

`node --test`: 33 pass, 0 fail, including the drift test.


## Real run (e2e)

Sandbox in a scratch folder: a Project from `test/fixture-project`, the three Installers run, one App `api` (git repo, `node:test`, lcov coverage). The App is a stand-in for `node-bono`: same layout, no real Skeleton generator, no `docs/governance/`. The Agents were general-purpose subagents told to act as the installed Agent files (`be-dev-agent` sonnet, `test-gate-agent` haiku, `code-review-agent` opus, `commit-agent` haiku). The orchestrator ran `dev-loop` steps 1-4, 8 and the preflight by hand, and wrote the `agent-config.yml` section itself (the first-contact confirmation was not asked of a person).

Findings from the run:

- Fixed: `unit-test-gate` and `coverage-gate` said `node scripts/gate.mjs` from the App folder, but `scripts/` is at the Project root. The Agents corrected it to `../../scripts/gate.mjs`; the skills now say so.
- `gate.mjs changes` matches tests by file name, so a supporting file (`errors.js`) tested only through another file's tests got a real `FAIL`. The dev added `errors.test.js` in Fix Round 1. This is the documented stem shortcut at work.
- The dev wrote one source change before seeing its new test fail (self-reported on T2).
- `precedence.md` puts node-bono layers at the App root, an App using `src/` contradicts it. Two Agents flagged it. A real `node-bono` App was not available to settle it.
- The coverage command needs the `coverage/` folder to exist. `dev-loop`'s proposed commands for `node-bono` (`c8`), `go-bono` and `laravel` were not run here.
- Not reproduced: three `FAIL`s in a row ending `blocked` (AC10, counter only).

## Re-check: skills per App (2026-12-18)

Since `04275c0` and the fixes after it, an Installer runs in one App folder and writes everything there: Agents, skills, Code Rules, `agent-config.yml` and `scripts/gate.mjs`. The Project root is only checked; Tickets stay there. The table and the real run above predate it: they ran with everything at the Project root and `dev-loop` opened there.

| AC | Result | How checked |
|----|--------|-------------|
| 1 | passed | Fixture with Apps `apps/api` (own git repo) and `apps/web`; the three Installers run from `apps/api/`. In `apps/api/`: 4 Agents under `.claude/agents/`, 7 skills under `skills/`, `docs/code-rules/` with `cr-001`..`cr-013`, `agent-config.yml`, `scripts/gate.mjs`; `.claude/skills/<name>` and `.agents/skills/<name>` link to `../../skills/<name>`. 48 paths in `.git/info/exclude`, `git status --short` empty. Every file outside `apps/` has the same checksum as before; `apps/web/` stays empty. Second run: `Ditulis: -`. Also `test/install.test.mjs`. |
| 2 | passed | Installer run from the Project root: `Bukan folder App: jalankan dari apps/<app>/ di dalam Project.`, exit 1. |
| 3 | passed | `add-dev-loop` run from `apps/web/`, where the other two have not run: `Jalankan dulu: add-be-dev-agent, add-code-review-agent.`, exit 1, although they ran in `apps/api/`. |
| 4-13 | not re-run | The installed skills now run from `apps/<app>/`: Code Rules, `agent-config.yml` and `scripts/` in the App, Tickets through `../../`. No real `dev-loop` run has used them yet. |

`node --test`: 64 pass, 0 fail.

Open:

- Not checked by a real run: Claude Code opened in `apps/<app>/` should load the Agents from the App's own `.claude/agents/`.
- Projects installed before `04275c0` keep the old root copies (`skills/`, `.claude/agents/`, `docs/code-rules/`, `agent-config.yml`, `scripts/gate.mjs`, `AGENTS.md` rows); delete them and run the Installers in each App.
