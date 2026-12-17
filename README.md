# ss-agents

Installer skills that add dev agents to a `project-workflow` Project: Agents implement Tickets test-first, gate them, review them against Code Rules, and commit locally.

Node is required: `npx skills add`, `install.mjs` and `gate.mjs` all run on it.

## Installers

| Skill | Installs |
|-------|----------|
| `add-be-dev-agent` | `be-dev-agent`, skills `sync-task` and `implement-task`, `docs/code-rules/`, `agent-config.yml`, `scripts/gate.mjs` |
| `add-code-review-agent` | `test-gate-agent`, `code-review-agent`, skills `unit-test-gate`, `coverage-gate` and `code-review-task`, plus the shared Code Rules and `gate.mjs` when missing |
| `add-dev-loop` | `commit-agent`, skills `dev-loop` and `dev-commit` |

Each Installer writes only paths that do not exist, so an edited file survives a re-run. To take a newer version, delete the path and run the Installer again. Each one also adds its `Peta Folder` rows to `AGENTS.md`.

## Install

Run from the Project root, in this order. `add-dev-loop` refuses until the first two have run.

```
npx skills add sonysetiawan97/ss-agents --skill add-be-dev-agent
npx skills add sonysetiawan97/ss-agents --skill add-code-review-agent
npx skills add sonysetiawan97/ss-agents --skill add-dev-loop
```

Then ask the agent to run each skill. An Installer refuses a repo without `docs/project.md` (run `project-setup`) or `docs/tasks/` (run `project-task`).

## Run the Dev Loop

On a feature branch in the App repo, with both repos clean and the test suite green:

```
dev-loop max=3
```

`dev-loop` picks the lowest-ID `todo` Ticket whose blockers are `done`, then implements, gates, reviews (up to two Fix Rounds) and commits it: one commit in the App repo, one in the Project repo. Nothing is pushed. Without `max`, it works one Ticket. It runs in the main session.

## Code Rules

`docs/code-rules/` holds one file per rule. Dev and review both read every `cr-*.md` present: delete a file to drop a rule, add one to add a rule.

## Development

```
npm test        # node --test, includes the drift test
npm run sync    # copy shared/ into each Installer
```
