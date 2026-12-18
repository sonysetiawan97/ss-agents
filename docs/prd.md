# PRD: Dev agents for project-workflow Projects

## Problem

A Project built with `project-workflow` ends with dev Tickets under `docs/tasks/dev/<app>/`, but nothing works them. A developer has to pick each Ticket, implement it, check that tests pass and coverage holds, review the design against Clean Architecture (Robert C. Martin) with DDD and the App's Skeleton rules, and commit it, all by hand. Clean Architecture rules live in people's heads, so they are applied unevenly, and the review step is the first to be skipped.

## Goals / Non-Goals

Goals:

- Install agents into a Project, through Installer skills, that take a Ticket from `todo` to `done` and committed.
- Keep the Clean Architecture, DDD and framework rules written down as Code Rules, one file each, that the team adds to or removes from, and that the dev agent follows and the review agent enforces alike.
- Loop dev and review until the work passes or the Fix Rounds run out, over one or many Tickets per run.

Non-goals:

- Repos not built with `project-workflow`.
- Runtimes other than Claude Code as a first-class target: other runtimes get a headless fallback only.
- Pushing, merging, or opening a MR/PR. The Dev Loop only suggests a MR/PR to `dev`.
- Refactoring existing code the Ticket does not touch.
- Changing `contracts/`, `architectures/`, `glossary.md`, `docs/prd.md`, `docs/fsd.md`, or writing an ADR: a Ticket that needs it halts.

## Users / Actors

- **Developer** (human): runs the Installers and the Dev Loop in a Project, answers its confirmations, opens the MR/PR.
- **`be-dev-agent`**: claims and implements a Ticket.
- **`test-gate-agent`**: runs the test and coverage Gates.
- **`code-review-agent`**: reviews the change against the Code Rules and the Skeleton rules; read-only.
- **`commit-agent`**: commits a passed Ticket.
- **Dev Loop**: the main-session run that dispatches the four Agents.

## Requirements

### Distribution and install

1. This repo uses the `ss-skills` layout: one folder per skill under `skills/<name>/`, installable with `npx skills add sonysetiawan97/ss-agents --skill <name>`. An Installer carries what it installs inside its own folder.
2. Three Installers: `add-be-dev-agent`, `add-code-review-agent`, `add-dev-loop`.
   - `add-be-dev-agent` installs `be-dev-agent` with `sync-task` and `implement-task`.
   - `add-code-review-agent` installs `test-gate-agent` with `unit-test-gate` and `coverage-gate`, and `code-review-agent` with `code-review-task`.
   - `add-dev-loop` installs `dev-loop`, `dev-commit` and `commit-agent`, and refuses to run unless both other Installers have run.
3. Every Installer and the Dev Loop refuse to run, naming `project-setup` or `project-task`, when `docs/project.md` or `docs/tasks/` is missing.
4. An Installer runs in the App folder `apps/<app>/` and writes into that App only: skills as `skills/<name>/`, reached from `.claude/skills/<name>` and `.agents/skills/<name>` by symlink, Agent definitions as `.claude/agents/<name>.md`, Code Rules in `docs/code-rules/`, `agent-config.yml` and `scripts/gate.mjs`. Every installed path is listed in the App repo's `.git/info/exclude`. The Project root and other Apps are never written. The Dev Loop runs with the App folder as the working directory and reads and updates Tickets in the Project root through `../../`.
5. Whichever Installer runs first in an App writes its `docs/code-rules/`; Code Rules shared by the dev and review agents exist once per App.
6. An Installer writes only paths that do not exist yet and never overwrites a file the team has changed. To take a newer version, the team deletes the path and runs the Installer again.
7. An Installer never edits `AGENTS.md`: the Project's is in the root, which it does not write, and the App's is tracked, so editing it would leave the App repo dirty.
8. Default models in the Agent frontmatter: `be-dev-agent` `sonnet`, `test-gate-agent` `haiku`, `code-review-agent` `opus`, `commit-agent` `haiku`. Aliases, not pinned versions; the team may edit them.
9. The Installers, `dev-loop` and `dev-commit` set `disable-model-invocation: true`. The Agents read their own skills by path.

### Tickets

10. A Ticket is a `project-task` Ticket file; skills keep "task" in their names after the `docs/tasks/` path.
11. `sync-task` takes Tickets from a folder (default `../../docs/tasks/dev/<app>/`, the current App's Tickets in the Project root), the count asked (default 1). Eligible: `Status: todo` and every Ticket in `Diblokir oleh` is `done`. Order: lowest ID first.
12. Claiming a Ticket sets `Status: in-progress` and `Penanggung Jawab: be-dev-agent`, in the Ticket file and its `docs/tasks.md` row in the same edit.
13. Status flow: `todo` → `in-progress` (claimed) → `review` (dev done) → `done` (passed and committed). FAIL returns it to `in-progress` for a Fix Round. A halt sets `blocked` with a dated `Komentar` giving the reason.
14. On `done`, the Ticket gets a dated `Komentar`: each Gate's Verdict, coverage percentage, Fix Round count, the WARN list, and the App repo commit sha.

### Implementation (`implement-task`)

15. Work test-first (red → green → refactor) for domain and application code. Every `Kriteria Penerimaan` line maps to at least one test; the dev report lists the map.
16. Read the App's `apps/<app>/CLAUDE.md` and the governance it names before writing code.
17. Halt, never guess, when the Ticket needs a change to `contracts/` or `architectures/`, conflicts with the Skeleton with no ADR settling it (`HALT: konflik arsitektur`, naming both files and lines), or a Code Rule is ambiguous: the Agent cannot ask the user. The Agent never writes an ADR and never edits Project root docs or the Skeleton's own docs and ADRs; in the Project it changes only the Ticket's `Status` and `Komentar` and `docs/tasks.md`. The Dev Loop halts when anything else in the Project changed.

### Code Rules

18. One file per rule, `docs/code-rules/cr-NNN-<slug>.md`, with the sections `Aturan`, `Alasan`, `Severity` (FAIL or WARN), `Cara Cek`, and `Contoh` (❌/✅ in Node, PHP and Go). IDs `CR-NNN` are global.
19. The v1 set:
    - `CR-001` dependency direction: presentation → application → domain; infrastructure implements domain or application interfaces.
    - `CR-002` domain imports no framework, ORM or HTTP.
    - `CR-003` application may use DI annotations (`@Injectable`, `#[Inject]`) and nothing else from a framework.
    - `CR-004` one use case per action, one public method.
    - `CR-005` repository interface in domain, implementation in infrastructure.
    - `CR-006` presentation does routing, input validation, DTO mapping and the use case call; no business logic.
    - `CR-007` entities and value objects guard their own invariants; every `BR-NNN` is enforced in domain.
    - `CR-008` domain and application have unit tests; mocks only at ports.
    - `CR-009` names follow the Project's `glossary.md`.
    - `CR-010` code in English (identifiers, test names); no comments except those a tool or the Skeleton requires (godoc for exported Go identifiers, directives such as `//go:build` or `// eslint-disable-next-line`, skip reasons node-bono requires), and those in English.
    - `CR-011` Clean Code: small single-purpose functions, meaningful names, no dead code.
    - `CR-012` domain errors are typed errors, never strings or HTTP codes.
20. Default layout, itself a Code Rule the team may change, grouped by aggregate inside each layer: Node `src/{domain,application,infrastructure,presentation}`; Laravel `app/Domain`, `app/Application`, `app/Infrastructure`, with presentation in `app/Http` and `routes/api.php`; Go `internal/{domain,application,infrastructure,presentation/http}`, wired in `cmd/<app>/main.go`.
21. Skeleton rules: `docs/code-rules/skeleton/<skeleton>.md` for `laravel`, `node-bono`, `go-bono`, each a thin pointer to the App's own `CLAUDE.md`, `docs/governance/` and `.claude/agents/sagara-code-reviewer.md`, plus the precedence. No governance content is copied.
22. Framework rules for Apps without a Skeleton: `docs/code-rules/framework/<framework>.md` for `express`, `gin`, `laravel`, same format as a Code Rule. An App on another framework gets the core rules only, and a WARN "no framework Code Rule".
23. Precedence: core CA dependency direction > Skeleton rules > framework rules. Skeleton layout replaces the default layout.
24. In `node-bono` and `laravel`, new business logic (a `BR-NNN` beyond CRUD and field validation) goes into added domain, application and infrastructure layers; plain CRUD keeps the Skeleton generator and counts as compliant. Only the diff is judged: new logic added to an existing file must move to the layers, untouched code is left alone. See [ADR-0002](adr/0002-ca-layers-added-to-non-ca-skeletons.md).

### Gates

25. Order: `unit-test-gate` first; red → FAIL and the other Gates are skipped. Green → `coverage-gate` and `code-review-task` both run, their findings join into one Fix Round, and the overall Verdict is the worst one.
26. `unit-test-gate`: runs the App's whole test suite. Any red test → FAIL, with the failure output quoted verbatim. No test for changed domain or application code → FAIL; no test while only presentation or config changed → WARN.
27. `coverage-gate`: line coverage of the files the Ticket changed in domain and application. ≥70% PASS, 50% up to below 70% WARN, below 50% FAIL; 70 exactly is PASS, 50 exactly is WARN. Same thresholds for every App. A script shipped with the skill filters the coverage report (lcov, clover, coverprofile) to the changed files and computes the percentage; the model does not compute it.
28. `code-review-task`: judges the diff against the Code Rules, the Skeleton or framework rules, and the `Kriteria Penerimaan` test map. A broken rule's `Severity` sets the Verdict; a criterion with no test is FAIL.
29. WARN never blocks: the Ticket passes and the warning goes in the report and the `Komentar`.

### Dev Loop

30. Runs in the main session (subagents cannot dispatch subagents). Takes `max=N`; each iteration claims one Ticket right before dispatch, never N up front, and re-lists eligible Tickets after each commit.
31. Per Ticket: preflight → `sync-task` → `be-dev-agent` → `test-gate-agent` → `code-review-agent` (only if tests are green) → on PASS `commit-agent`. Each Agent runs in a fresh context; the reviewer never shares the dev's context. Runtimes without subagents run each Agent as a headless process.
32. Preflight, per Ticket, refuses to start when: the App repo `apps/<app>/` or the Project repo has uncommitted changes; the App repo is on a branch in `protected_branches` (default `main`, `master`, `dev`, `staging`, `live`); the App's test suite is already red.
33. On a protected branch, the Dev Loop suggests `feat/<ticket-id>-<slug>` (e.g. `feat/f-01-02-api-01-cancel-order`) and creates it in the App repo only when the user agrees.
34. At most 2 Fix Rounds per Ticket; the third FAIL halts. A halt stops the whole run and leaves the working trees as they are; the next run waits at preflight until a human cleans them.
35. The final report lists each Ticket's result and ends with the suggestion to open a MR/PR to `dev`.

### Commit (`dev-commit`)

36. On PASS, `commit-agent` commits the code in the App repo, then the Ticket file and `docs/tasks.md` in the Project repo: two commits per Ticket, on the current branch, never pushed, files staged by name. See [ADR-0001](adr/0001-dev-loop-commits-in-two-repos.md).
37. Commit messages use `skills/project-commit/templates/commit-message.txt` when it exists, else a built-in copy of the same template, with the `Tiket:`, `ID-Project:` and `Co-Authored-By:` trailers. The "why" comes from the Ticket's `Tujuan`. `project-commit` itself is not called.

### Agent Config

38. One `agent-config.yml` per App, in the App folder, with one section for the App: Skeleton (or framework when none), test command, coverage command, thresholds, Fix Round limit, `protected_branches`.
39. Filled the first time the Dev Loop touches an App: it guesses the Skeleton from the first heading of `apps/<app>/CLAUDE.md` and the manifest, proposes commands, and writes them after the user confirms. Default commands:
    - go-bono: `go test ./...`; coverage `go test -coverprofile=coverage.out ./internal/...`.
    - node-bono: `pnpm test`; coverage `pnpm exec c8 --reporter=lcov mocha --recursive test/`.
    - laravel: `php vendor/bin/phpunit`; coverage `php vendor/bin/phpunit --coverage-clover` (needs `pcov`).

### Language

40. Skill instructions are in English. Everything written into the Project (Ticket `Komentar`, commit messages, Dev Loop reports, Code Rule text) is in Indonesian. Code is in English.

## Acceptance Criteria

1. In a fresh `project-setup` Project, running the three Installers writes the Agents under `.claude/agents/`, the skills under each `apps/<app>/skills/`, `docs/code-rules/` with `CR-001`–`CR-012`, and the `AGENTS.md` rows; running them a second time changes no file.
2. Running any Installer outside a `project-workflow` Project stops with a message naming `project-setup`.
3. `add-dev-loop` before `add-be-dev-agent` and `add-code-review-agent` stops and names the missing Installer.
4. With two `todo` Tickets where the second is blocked by the first, `dev-loop max=2` commits both in order, each in two commits (App repo and Project repo), and both end `done` with a `Komentar`.
5. A Ticket whose `Diblokir oleh` Ticket is not `done` is never claimed.
6. A dev change that leaves a test red gets FAIL from `unit-test-gate` with the failing output verbatim, and `code-review-agent` is not dispatched.
7. A Ticket that changes domain code with no test gets FAIL; one that changes only presentation code with no test gets WARN and still commits.
8. Changed-file coverage of 70% passes, 69% passes with a WARN, 49% fails.
9. A domain file that imports the framework, ORM or HTTP gets FAIL citing `CR-002`.
10. Three FAILs on one Ticket halt the run: the Ticket ends `blocked` with a `Komentar`, nothing is committed, no later Ticket is started.
11. On `main` or `dev` in the App repo the Dev Loop does not start; it suggests a `feat/<ticket-id>-<slug>` branch and creates it only after the user agrees.
12. Uncommitted changes in the App repo or the Project repo, or an already red test suite, stop the Dev Loop before any Ticket is claimed.
13. The App commit carries `Tiket:`, `ID-Project:` and `Co-Authored-By:` trailers; no commit is pushed.
14. Deleting a Code Rule file removes the rule from both implementation and review; adding a file adds it to both, with no skill edited.

## Constraints / Assumptions

- Depends on the `project-workflow` Project layout: `docs/project.md`, `docs/tasks.md`, Ticket files under `docs/tasks/<division>/<app>/`, `glossary.md`, `AGENTS.md`, `skills/` with symlinks from `.claude/skills` and `.agents/skills`.
- Each App under `apps/<app>/` is its own git repo, ignored by the Project repo (`apps/*`).
- Claude Code subagents cannot dispatch subagents, so the Dev Loop must run in the main session.
- `project-commit` asks the user to confirm and is model-invocation-disabled, so it cannot run in the loop.
- Skeletons read at their latest tags: `go-bono` 0.0.1, `nodejs-backend` (node-bono) 2.0.0, `laravel-metronic` 3.0.0. Each already ships `docs/governance/`, `sagara-code-reviewer` and `sagara-*` skills. `node-bono` and `laravel` forbid code comments; `go-bono` requires godoc and follows module-first Clean Architecture.
- Known risk, accepted: `go-bono` CI blocks below 80% coverage, so a Ticket passing the Dev Loop at 70–79% still fails that CI.

## Companion Docs

None. This repo holds skills (markdown and small scripts): no database tables, no API endpoints, no pages, so `schemas.md`, `api-list.md` and `page-routes.md` do not apply.

## Changelog

<!-- newest first -->
- **2026-12-18** — R17 and Non-goals: dev Agents never write ADRs or edit Project root docs or Skeleton docs; a Skeleton conflict halts as `konflik arsitektur`, and the Dev Loop halts on any other Project change. From the tech lead of poc-vms after Ticket `f-00-02`, where the Agent edited `data-model.md` and a node-bono ADR. Pairs with project-workflow ADR-0024.
- **2026-12-17** — R39: node-bono coverage command uses `--reporter=lcov` instead of `json-summary`, so the three report formats `gate.mjs` reads stay lcov, clover and coverprofile as R27 states. Found while writing the spec.
- **2026-12-17** — PRD created from the grilling session on dev agents for `project-workflow` Projects: three Installers, four Agents, Dev Loop with Fix Rounds and two-repo commits (ADR-0001), Code Rules `CR-001`–`CR-012` with Skeleton and framework rules, hybrid CA in node-bono and laravel (ADR-0002), Gates at 70/50 coverage. No companions: skills repo.
