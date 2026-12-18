# ss-agents

Installer skills that add agents to a Project from `project-workflow`: a backend dev agent that implements Tickets and a code review agent that gates them, joined by a Dev Loop that sends work back for fixes or commits it.

## Language

**Ticket**:
One small unit of dev work for one App, written by `project-task` under `docs/tasks/dev/<app>/` and called "Tiket" in the Project; the skills that handle it keep "task" in their names, after the `docs/tasks/` path.
_Avoid_: issue, job, story

**Installer**:
A skill named `add-<agent>` that copies an Agent, its skills, and the shared Code Rules into one App of a Project.
_Avoid_: setup, bootstrap, init

**Agent**:
A subagent definition with its own skills and model, run in a fresh context: `be-dev-agent`, `test-gate-agent`, `code-review-agent`, or `commit-agent`.
_Avoid_: bot, worker, assistant

**Dev Loop**:
The run in the main session that takes Tickets one by one, dispatches `be-dev-agent`, `test-gate-agent`, and `code-review-agent`, sends FAIL back for a Fix Round, and has `commit-agent` commit on pass.
_Avoid_: pipeline, orchestrator, PM loop

**Gate**:
A check that returns one Verdict for one Ticket's changes: `unit-test-gate` and `coverage-gate` in `test-gate-agent`, `code-review-task` in `code-review-agent`.
_Avoid_: check, validator, test skill

**Verdict**:
A Gate's result: PASS, WARN (passes, with a note in the report), or FAIL (sent back to `be-dev-agent`).
_Avoid_: status, result, outcome

**Fix Round**:
One return of a Ticket from `code-review-agent` to `be-dev-agent` with the FAIL findings; at most 2 per Ticket.
_Avoid_: retry, iteration, rework

**Code Rule**:
One file in the App's shared rule folder (`docs/code-rules/`) that states a Clean Architecture, DDD, or framework rule, its reason, and examples; `implement-task` follows it and `code-review-task` enforces it.
_Avoid_: rule, guideline, convention, Aturan Bisnis

**Skeleton**:
A Sagara base repo an App starts from (`laravel`, `node-bono`, `go-bono`), with its own folder layout and conventions; an App built on a plain framework (Express, Gin, Laravel) has none.
_Avoid_: template, boilerplate, starter

**Agent Config**:
The file that holds each App's test and coverage commands, the coverage thresholds, and the Fix Round limit, read by the Gates and the Dev Loop.
_Avoid_: settings, env, profile
