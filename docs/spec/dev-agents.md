# Spec: Dev agents for project-workflow Projects

Source: the settled grilling decisions, plus `/docs/prd.md` when it covers the same feature. This spec is a decision record for a fresh session: it assumes no shared context.

Read with: [PRD](../prd.md) (requirements R1–R40, acceptance criteria AC1–AC14), [GLOSSARY.md](../../GLOSSARY.md), [ADR-0001](../adr/0001-dev-loop-commits-in-two-repos.md), [ADR-0002](../adr/0002-ca-layers-added-to-non-ca-skeletons.md). The PRD holds every rule; this spec holds how the pieces are cut and tested, and does not repeat the rule lists.

## Problem Statement

A Project built with `project-workflow` ends with dev Tickets under `docs/tasks/dev/<app>/` and no one to work them. The developer picks each Ticket, implements it, runs the tests, checks coverage, reviews the design against Clean Architecture with DDD and the App's Skeleton rules, and commits, all by hand. The architecture rules are unwritten, so they are applied unevenly, and review is the step that gets skipped.

## Solution

The developer installs three Installer skills into the Project. They add four Agents, their skills, a shared folder of Code Rules, and the Dev Loop. The developer then runs `dev-loop max=N` on a feature branch. For each Ticket, the Dev Loop:

1. claims the Ticket;
2. has `be-dev-agent` implement it test-first under the Code Rules;
3. has `test-gate-agent` run the tests and measure the coverage of the changed files;
4. has `code-review-agent` judge the diff against the Code Rules and the Skeleton's own governance;
5. sends any FAIL back for up to two Fix Rounds;
6. on PASS, has `commit-agent` commit the code to the App repo and the Ticket update to the Project repo.

The developer ends with local commits, `done` Tickets with a review `Komentar` each, and a suggestion to open a MR/PR to `dev`.

## User Stories

1. As a developer, I want to install the dev agent with one skill, so that a Project gets `be-dev-agent`, `sync-task` and `implement-task` without copying files by hand.
2. As a developer, I want to install the review agents with one skill, so that a Project gets `test-gate-agent`, `code-review-agent` and their Gates.
3. As a developer, I want to install the Dev Loop only after both agents exist, so that the loop never dispatches an Agent that is missing.
4. As a developer, I want the Installers to refuse a repo that is not a `project-workflow` Project, so that nothing is written where the Ticket layout does not exist.
5. As a developer, I want to run an Installer twice safely, so that a second run never overwrites the Code Rules my team edited.
6. As a developer, I want to take a newer Code Rule by deleting it and re-running the Installer, so that updates are explicit.
7. As a developer, I want the Installer to add the new folders to `AGENTS.md`, so that any agent in the Project can find the Code Rules and the Agent Config.
8. As a developer, I want the skills installed in each App, visible to both Claude Code and other runtimes, so that one copy under `apps/<app>/skills/` serves both through symlinks from the App's `.claude/skills/` and `.agents/skills/`, and the App repo never commits it.
9. As a developer, I want sensible default models per Agent, so that heavy judgment uses a strong model and mechanical work uses a cheap one, and I can still edit them.
10. As a developer, I want `sync-task` to take the lowest-ID `todo` Ticket whose blockers are `done`, so that work follows the order `project-task` planned.
11. As a developer, I want a claimed Ticket marked `in-progress` with `Penanggung Jawab: be-dev-agent`, in the Ticket file and `docs/tasks.md` together, so that nobody else picks it up.
12. As a developer, I want `sync-task` usable alone with a count, so that I can claim Tickets for manual work.
13. As a developer, I want `be-dev-agent` to read the App's own `CLAUDE.md` and governance first, so that Skeleton traps are respected.
14. As a developer, I want domain and application code written test-first, with every `Kriteria Penerimaan` line mapped to a test, so that the review can see each criterion is proven.
15. As a developer, I want `be-dev-agent` to halt and mark the Ticket `blocked` when the Ticket needs `contracts/` or `architectures/` changed, or a Code Rule is ambiguous, so that it never guesses.
16. As a tech lead, I want every architecture rule as one Code Rule file with a Severity, reasons, a check, and Node, PHP and Go examples, so that rules are strict, readable, and maintained by adding or deleting files.
17. As a tech lead, I want the dev agent and the review agent to read the same Code Rule files, so that what is built and what is enforced never drift apart.
18. As a tech lead, I want the Skeleton's own governance used as-is, through a thin pointer file, so that the Skeleton team's rules are not copied and gone stale.
19. As a tech lead, I want framework Code Rules for Express, Gin and Laravel Apps that have no Skeleton, so that plain-framework Apps get the same strictness.
20. As a tech lead, I want new business logic in `node-bono` and `laravel` Apps to go into added domain and application layers, while generated CRUD stays as the Skeleton makes it, so that business rules are testable without a database.
21. As a tech lead, I want only the diff judged, so that a Ticket never forces a refactor of code it did not touch.
22. As a tech lead, I want no code comments except those a tool or the Skeleton requires, so that intent lives in names and types.
23. As a developer, I want `unit-test-gate` to quote failing test output verbatim, so that the Fix Round gets the real error, not a summary.
24. As a developer, I want the review skipped when tests are red, so that the strong model is not spent on broken code.
25. As a developer, I want changed domain or application code with no test to FAIL, and changed presentation or config with no test to WARN, so that the test rule hits where tests are owed.
26. As a developer, I want coverage measured only on the files the Ticket changed in domain and application, so that an old App's low coverage does not fail every Ticket.
27. As a developer, I want coverage ≥70% to pass, 50–70% to pass with a WARN, and <50% to fail, computed by a script, so that the numbers are exact.
28. As a developer, I want the coverage and review findings joined into one Fix Round, so that the dev agent fixes everything at once.
29. As a developer, I want at most two Fix Rounds per Ticket and a halt on the third FAIL, so that a stuck Ticket comes to me instead of looping.
30. As a developer, I want a halt to stop the whole run and leave the trees untouched, so that I can inspect what went wrong.
31. As a developer, I want the Dev Loop to refuse uncommitted changes, a protected branch, or an already red suite, so that it never mixes its work with mine or blames itself for old failures.
32. As a developer, I want the Dev Loop to suggest `feat/<ticket-id>-<slug>` and create it only when I agree, so that I do not have to name branches.
33. As a developer, I want `dev-loop max=N` to claim one Ticket at a time and re-check eligibility after each commit, so that a halt leaves no Ticket claimed but unworked and newly unblocked Tickets join the run.
34. As a developer, I want the code committed in the App repo and the Ticket update committed in the Project repo, so that each repo's history holds its own changes.
35. As a PM, I want both commits to carry `Tiket:`, `ID-Project:` and `Co-Authored-By:` trailers from the `project-commit` template, so that `git log --grep` finds them like any other Project commit.
36. As a PM, I want a passed Ticket set to `done` with a dated `Komentar` (Verdicts, coverage, Fix Rounds, WARNs, App commit sha), so that I can see how it passed without reading the code.
37. As a developer, I want the Dev Loop to propose each App's test and coverage commands the first time it meets the App, and save them after I confirm, so that the Gates never guess a command.
38. As a developer, I want the final report to list each Ticket and suggest a MR/PR to `dev`, so that I know the next step; nothing is pushed.
39. As a developer on another runtime, I want each Agent run as a headless process, so that the Dev Loop still works without subagents.
40. As a maintainer of this repo, I want a drift test to fail when a skill's copy of shared files differs from `shared/`, so that the Installers ship the same Code Rules and scripts.

## Implementation Decisions

### Repo layout

- `ss-skills` layout: one installable folder per skill under `skills/`. Only the three Installers are installable skills of this repo: `add-be-dev-agent`, `add-code-review-agent`, `add-dev-loop`.
- Everything an Installer installs (Agent definitions, the Project skills `sync-task`, `implement-task`, `unit-test-gate`, `coverage-gate`, `code-review-task`, `dev-loop`, `dev-commit`, the Code Rule templates, the Agent Config template, and the scripts) lives inside that Installer's folder as templates.
- Content used by more than one Installer (the Code Rule set, `install.mjs`, `gate.mjs`) lives once in `shared/` and is copied into each Installer by a sync script, with a drift test. Same pattern as `ss-skills`.

### Installer (`install.mjs`)

- New decision from the spec seams: the file copying is done by a Node script, `install.mjs <app-root>`, that each Installer's SKILL.md runs. The model does not copy files. This makes idempotency and "never overwrite" checkable.
- The script checks that the Project exists (R3) and that the Dev Loop's prerequisite Installers have run in the same App (R2), writes only missing paths (R6), and edits no `AGENTS.md` (R7). It reports which paths it wrote and which it skipped.
- Where it writes in the Project is fixed by R4, R5, R21, R22 and R38. `agent-config.yml` starts with no App sections; the Dev Loop fills them (R39).
- Everything goes into the App the Installer runs in (R4): Agent definitions, skills and their links, Code Rules, `agent-config.yml` and `scripts/gate.mjs`. The script takes the App folder `apps/<app>/` (the coding agent is opened there) and finds the Project root two levels up only to check it; it never writes there or in another App. It refuses, writing nothing, when the folder is not `apps/<app>/`. Each App that needs the Dev Loop runs the Installers itself; `add-dev-loop` checks the other two Installers' skills in that App.
- Per App, each skill is linked as `.claude/skills/<name>` and `.agents/skills/<name>` (per-skill links, so an App's own `.claude/skills/` folder is kept) and listed in the App repo's `.git/info/exclude`. Not `.gitignore`: editing it would leave the App repo dirty and fail the Dev Loop preflight. An App that is not its own git repo is reported and left unexcluded.

### Agents and skills

- Four Agent definitions with default models per R8. Each Agent's file tells it to read its skills by path, the same way `ss-pm-001` workers do.
- `dev-loop` and `dev-commit` are user-invoked (`disable-model-invocation: true`). The Agent skills are read by path, not invoked.
- Each Agent ends with a one-line report the Dev Loop parses. The words are fixed:
  - `be-dev-agent`: `DONE` or `HALT: <reason>`, plus the changed-file list and the `Kriteria Penerimaan` → test map;
  - `test-gate-agent` and `code-review-agent`: `PASS`, `WARN`, or `FAIL`, plus findings;
  - `commit-agent`: `COMMITTED <app-sha>` or `HALT`.

### Gate script (`gate.mjs`)

- `gate.mjs changes`: input the changed-file list and the App's layer map, from the Code Rule layout or the Skeleton layout. Output each file's layer and the missing-test Verdict per R26.
- `gate.mjs coverage`: input a coverage report (lcov from `c8`, clover from PHPUnit, coverprofile from Go), the changed-file list, and the thresholds. Output JSON with the percentage and the Verdict per R27, boundaries included.
- `test-gate-agent` (Haiku) runs the App's test command from `agent-config.yml`, then these two subcommands, and passes their JSON and the raw test output on unchanged.

### Code Rules

- File format, IDs, the v1 set `CR-001`–`CR-012`, the default layout, the Skeleton pointer files, the framework files and their precedence are fixed by R18–R24. Rule text is Indonesian; code in examples is English (R40).
- The Skeleton pointer files name the App's `CLAUDE.md`, `docs/governance/` and `.claude/agents/sagara-code-reviewer.md`. `code-review-task` uses that reviewer's checklist as the Skeleton rules.

### Dev Loop

- Runs in the main session, opened in the App folder `apps/<app>/`, and works only that App's Tickets (`../../docs/tasks/dev/<app>/`). The Code Rules, `agent-config.yml` and `scripts/` are in the App folder. Tickets and `docs/tasks.md` are read and updated in the Project root through `../../`; the Project commit runs as `git -C ../..`.
- Per-Ticket order, preflight, branch suggestion, Fix Round limit, halt behaviour and final report are fixed by R30–R35.
- Status changes and `Komentar` follow R12–R14. Every Status change also updates the Ticket's row in `docs/tasks.md` in the same edit.
- Agent Config detection on first contact with an App follows R38–R39. The user confirms in the main session before anything is dispatched for that App.

### Commit

- `commit-agent` runs `dev-commit`: the App repo commit first, then the Project repo commit (R36–R37, ADR-0001). Files are staged by name from the dev report's changed-file list, plus the Ticket file and `docs/tasks.md`.

## Testing Decisions

- A good test here checks what a user of the script sees: files written or not written in a Project folder, the JSON Verdict for a given report. It never checks internal helpers. Tests run with `node --test`, as in `ss-skills`.
- **Seam A, `gate.mjs` CLI.** Fixture coverage reports in all three formats and fixture changed-file lists.
  - Covers AC7 and AC8: 70% PASS, 69% WARN, 50% WARN, 49% FAIL; domain change with no test FAIL; presentation-only change with no test WARN.
  - Covers files outside domain and application being ignored by coverage.
- **Seam B, `install.mjs` CLI.** A fixture Project folder shaped like `project-setup` output, plus a non-Project folder.
  - Covers AC1: files written into the App, nothing written outside it, skills linked, every installed path in `.git/info/exclude` with the App's `git status` left clean, second run changes nothing, an edited Code Rule survives a re-run.
  - Covers installing into the App it runs in only, another App untouched, and the refusal of a folder that is not `apps/<app>/`.
  - Covers AC2 (refuses a non-Project) and AC3 (`add-dev-loop` names the missing Installer).
  - Covers AC14 at the file level: Code Rules are plain files the skills list, not names baked into a skill.
- **Seam C, drift test.** Fails when any Installer's copy of a `shared/` file differs.
- **Manual acceptance, no automated seam.** AC4–AC6 and AC9–AC13 need real Agents. Check them by running the Installers and `dev-loop` in a fixture Project with one App scaffolded from `node-bono`, with Tickets written to trigger each case: blocked order, red test, domain import of the framework, three FAILs, protected branch, dirty tree.
- Prior art: `ss-skills/sync.mjs` and `ss-skills/sync.test.mjs` for the sync and drift test.

## Out of Scope

- Repos not built with `project-workflow`.
- Runtimes other than Claude Code as a first-class target (headless fallback only).
- Push, merge, opening a MR/PR, creating a branch without the user's consent.
- Refactoring code a Ticket does not touch.
- Changing `contracts/` or `architectures/`: such a Ticket halts.
- Calling `project-commit` from the loop; only its template is used.
- Copying Skeleton governance into Code Rules.
- Per-App coverage thresholds: every App uses 70/50 for now, including `go-bono`, whose CI blocks below 80% (accepted risk).
- Claiming N Tickets up front inside the Dev Loop.
- Automated tests of the Agents' judgment; that is a manual acceptance run.

## Further Notes

- Skeletons were read at their latest tags: `go-bono` 0.0.1, `nodejs-backend` (node-bono) 2.0.0, `laravel-metronic` 3.0.0, from `ssh://git@gitlab.sagara.id:2224/framework/<repo>.git`. The `gitlab-skeleton` MCP token was invalid at the time. Tags mix `v1.x` and `2.0.0` styles, so sort by semver, not by name.
- Each Skeleton already ships `sagara-code-reviewer`, `sagara-implement`, `sagara-review`, `sagara-ship`, plus `sagara-new-bundle` (node-bono) or `sagara-new-resource` (laravel). The Agents must not clash with them by name. `implement-task` should use the generator for plain CRUD (ADR-0002).
- `node-bono` MySQL tests skip themselves without a database. That is one reason business rules move into a domain layer that tests can reach (ADR-0002).
- Node must be on the developer's machine to run `install.mjs` and `gate.mjs`. `npx skills add` already needs it.
