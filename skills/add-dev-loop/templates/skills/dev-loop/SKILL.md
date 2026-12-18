---
name: dev-loop
description: Take one Ticket from todo to done: claim, implement, gate, review, commit. Runs in the main session. Use when the developer wants a Ticket worked end to end.
disable-model-invocation: true
---

# Dev loop

Arguments: optional Ticket ID, optional `max=N` (default 1). Without an ID, `sync-task` picks the lowest-ID eligible Ticket of `../../docs/tasks/dev/<app>/`.

The session runs in the App folder `apps/<app>/`; the Project root is `../../`. Tickets and `docs/tasks.md` live there and are read and updated there. The Code Rules (`docs/code-rules/`), `agent-config.yml` and `scripts/` are in the App folder. `<app>` is the current folder's name; the Dev Loop works only this App's Tickets.

Run in the main session: subagents cannot dispatch subagents. Dispatch each Agent in a fresh context, one after another; the reviewer never shares the dev's context. A runtime without subagents runs each Agent as a headless process with the same prompt.

Everything you write into the Project (Ticket `Komentar`, `agent-config.yml` comments, the report) is in Indonesian. Skill text and code stay in English.

## Steps

With `max=N`, run steps 1–9 per Ticket, one Ticket per iteration, at most N. Claim only at step 4, never N up front. After each commit, re-list the eligible Tickets at step 1: the commit may have unblocked one. Stop early when none is left or on any halt.

1. Pick the Ticket: the named one (first iteration only), else the lowest-ID `todo` Ticket whose blockers are all `done` (the `sync-task` rule). None → report that and stop. A named Ticket whose `Aplikasi` is another App → report that and stop.
2. Agent Config. Read `agent-config.yml`. When it has no section for the App, this is first contact:
   - Guess the Skeleton from the first heading of the App's `CLAUDE.md` and the manifest (`package.json`, `composer.json`, `go.mod`); none matches → the plain framework.
   - Propose the commands. go-bono: test `go test ./...`, coverage `go test -coverprofile=coverage.out ./internal/...`. node-bono: test `pnpm test`, coverage `pnpm exec c8 --reporter=lcov mocha --recursive test/`. laravel: test `php vendor/bin/phpunit`, coverage `php vendor/bin/phpunit --coverage-clover` (needs `pcov`). A plain framework: read the manifest and propose.
   - Show the Skeleton, both commands, the coverage report path, thresholds (`pass: 70`, `warn: 50`), `fix_rounds: 2` and `protected_branches` (`main`, `master`, `dev`, `staging`, `live`). Ask the user to confirm or edit. Write the section only after the answer. No answer → stop, write nothing.
   - Section shape: `<app>:` with keys `skeleton`, `test`, `coverage`, `coverage_report`, `pass`, `warn`, `fix_rounds`, `protected_branches`.
3. Preflight. Any failure: report it and stop before any Ticket is claimed. Change nothing.
   - `git status --short` in the App folder and in `../../` is empty.
   - The App repo's branch is not in `protected_branches`. On a protected branch, suggest `feat/<ticket-id>-<slug>` (for example `feat/f-01-02-api-01-cancel-order`), create it in the App repo only when the user agrees, else stop.
   - Run the App's test command in the App folder. Red → stop and quote the output; the suite was red before this Ticket.
4. Claim: read `skills/sync-task/SKILL.md` and follow it for this Ticket (count 1).
5. Dispatch `be-dev-agent` with the Ticket file. In a Fix Round also pass the joined findings verbatim. Report `DONE` → check `git status --short` in `../../`: anything changed besides the Ticket file and `docs/tasks.md`, or a changed-file list naming the App's `CLAUDE.md`, `docs/governance/` or `docs/adr/`, → halt with `dokumen di luar Tiket diubah: <paths>`. Otherwise continue (it sets `review`). `HALT: <reason>` → halt (below).
6. Dispatch `test-gate-agent` with the Ticket file and the changed-file list. Its Verdict is `FAIL` → skip step 7 and go to step 8.
7. Only when tests are green: dispatch `code-review-agent` with the Ticket file and the dev report (changed-file list and the `Kriteria Penerimaan` → test map).
8. Join the findings of both Agents. The overall Verdict is the worst: `FAIL` over `WARN` over `PASS`. `FAIL` → set `Status` to `in-progress` in the Ticket file and its `../../docs/tasks.md` row. Fix Rounds used < `fix_rounds` → count one Fix Round and go back to step 5 with the joined findings. Else (the third FAIL) → halt, quoting the findings.
9. `PASS` or `WARN`: dispatch `commit-agent` with the Ticket file, the changed-file list, each Verdict, the coverage percentage, the Fix Round count and the WARN list. `COMMITTED <app-sha>` → done; the Ticket's `Komentar` carries the Fix Round count. `HALT <reason>` → halt.

## Halt

A halt sets the Ticket `blocked` in the Ticket file and its `../../docs/tasks.md` row, adds a dated `Komentar` with the reason, and stops the whole run: no later Ticket starts, nothing is committed for this Ticket, and both trees stay as they are. Preflight of the next run waits until a human cleans them.

## Report

List each Ticket, its result (`done`, `blocked`, `FAIL` or `tidak ada Tiket`), each Verdict, the coverage percentage, the WARN list and the App commit sha. After a commit, end with the suggestion to open a MR/PR to `dev`; nothing is pushed.
