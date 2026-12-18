# ss-agents

Installer skills that add dev agents to a [`project-workflow`](https://github.com/sonysetiawan97/project-workflow) Project: Agents implement Tickets test-first, gate them, review them against Code Rules, and commit locally.

Node is required: `npx skills add`, `install.mjs` and `gate.mjs` all run on it.

## Installers

| Skill | Installs |
|-------|----------|
| `add-be-dev-agent` | `be-dev-agent`, skills `sync-task` and `implement-task`, `docs/code-rules/`, `agent-config.yml`, `scripts/gate.mjs` |
| `add-code-review-agent` | `test-gate-agent`, `code-review-agent`, skills `unit-test-gate`, `coverage-gate` and `code-review-task`, plus the shared Code Rules and `gate.mjs` when missing |
| `add-dev-loop` | `commit-agent`, skills `dev-loop` and `dev-commit` |

Everything an Installer writes goes into the App it runs in, `apps/<app>/`: Agents in `.claude/agents/`, skills in `skills/<name>/` (linked from `.claude/skills/` and `.agents/skills/`), Code Rules in `docs/code-rules/`, `agent-config.yml` and `scripts/gate.mjs`. Each installed path is listed in the App repo's `.git/info/exclude` so it stays out of its commits. The Project root and other Apps are never written. Tickets stay in the Project root (`docs/tasks/`, `docs/tasks.md`); the skills read and update them there through `../../`. Run the Installers in each App that needs them.

Each Installer writes only paths that do not exist, so an edited file survives a re-run. To take a newer version, delete the path and run the Installer again.

## Install

`project-workflow` lives at https://github.com/sonysetiawan97/project-workflow. Create each Project from it first (`docs/project.md` and `docs/tasks/` come from its skills `project-setup` and `project-task`).

The Dev Loop needs all three Installers, so run them in **every App** you want to run it in. Running them in one App does not cover another.

Step 1, once per machine: install the three skills globally (drop `-g` to install into the current folder only).

```
npx skills add sonysetiawan97/ss-agents --skill add-be-dev-agent -g
npx skills add sonysetiawan97/ss-agents --skill add-code-review-agent -g
npx skills add sonysetiawan97/ss-agents --skill add-dev-loop -g
```

Installing a skill does not install the Agents. Step 2, for each App: open the coding agent in the App folder `apps/<app>/` and ask it to run the skills in this order (`add-dev-loop` refuses until the first two have run):

```
run skill add-be-dev-agent
run skill add-code-review-agent
run skill add-dev-loop
```

Each skill writes its files into that App only. An Installer refuses a folder that is not `apps/<app>/` of a Project, or a Project without `docs/project.md` (run `project-setup`) or `docs/tasks/` (run `project-task`).

Upgrading from a version that installed into the Project root: delete the root copies (`skills/`, `.claude/agents/`, `docs/code-rules/`, `agent-config.yml`, `scripts/gate.mjs` and the `AGENTS.md` Peta Folder rows), then run the three Installers in each App.

## Run the Dev Loop

Open the coding agent in the App folder `apps/<app>/`. On a feature branch in the App repo, with both repos clean and the test suite green:

```
dev-loop max=3
```

`dev-loop` picks the lowest-ID `todo` Ticket of that App (`docs/tasks/dev/<app>/` in the Project root) whose blockers are `done`, then implements, gates, reviews (up to two Fix Rounds) and commits it: one commit in the App repo, one in the Project repo. Nothing is pushed. Without `max`, it works one Ticket. It runs in the main session.

## How it works

`dev-loop` runs in the main session and dispatches each Agent in a fresh context, one after another:

```
sync-task            claim the Ticket (todo -> in-progress)
be-dev-agent         implement test-first, set review      (sonnet)
test-gate-agent      run tests, check changes, coverage    (haiku)
code-review-agent    review the diff against Code Rules    (opus)
commit-agent         two commits, Ticket -> done           (haiku)
```

- The reviewer is dispatched only when the tests are green.
- The Verdict is the worst of the gates: `FAIL` over `WARN` over `PASS`. `WARN` still commits.
- A `FAIL` sends the findings back to `be-dev-agent` as a Fix Round. The Ticket goes back to `in-progress`.
- A halt (a third `FAIL`, or an Agent reporting `HALT`) sets the Ticket `blocked` with a dated `Komentar` and stops the whole run.

## Configuration

`agent-config.yml` in the App folder holds the App's section. `dev-loop` proposes it on first contact with the App and writes it only after you confirm.

```yaml
my-app:
  skeleton: node-bono
  test: pnpm test
  coverage: pnpm exec c8 --reporter=lcov mocha --recursive test/
  coverage_report: coverage/lcov.info
  pass: 70
  warn: 50
  fix_rounds: 2
  protected_branches: [main, master, dev, staging, live]
```

| Key | Meaning |
|-----|---------|
| `skeleton` | Skeleton the App is built on: `node-bono`, `go-bono`, `laravel`, or the plain framework |
| `test` | Command that runs the test suite |
| `coverage` | Command that writes the coverage report |
| `coverage_report` | Path of the report (lcov, clover or Go coverprofile) |
| `pass`, `warn` | Line coverage of changed domain and application files: at or above `pass` is PASS, at or above `warn` is WARN, below is FAIL |
| `fix_rounds` | Fix Rounds allowed per Ticket before a halt |
| `protected_branches` | Branches `dev-loop` refuses to work on |

## Code Rules

`docs/code-rules/` in the App holds one file per rule. Dev and review both read every `cr-*.md` present: delete a file to drop a rule, add one to add a rule.

## Development

```
npm test        # node --test, includes the drift test
npm run sync    # copy shared/ into each Installer
```
