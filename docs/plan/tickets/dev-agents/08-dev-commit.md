# 08 — add-dev-loop, dev-commit and commit-agent

- **Date:** 2026-12-17
- **Status:** done
- **Selesai:** 2026-12-17 · ss-agents@uncommitted
- **Blocked by:** 01 — Installer tracer: add-be-dev-agent, install.mjs and sync-task
- **Source:** docs/spec/dev-agents.md, docs/prd.md

## What to build

Add the `add-dev-loop` Installer, which refuses to run until `add-be-dev-agent` and `add-code-review-agent` have run and names the missing one (R2). It installs `dev-commit` and `commit-agent` (default model `haiku`).

`dev-commit` commits a passed Ticket in two commits: the code in the App repo, then the Ticket file and `docs/tasks.md` in the Project repo, on the current branch, staged by name, never pushed (R36, ADR-0001). Messages use `skills/project-commit/templates/commit-message.txt` when present, else a built-in copy, with `Tiket:`, `ID-Project:` and `Co-Authored-By:` trailers and the why from the Ticket's `Tujuan` (R37). Before the Project commit it sets `Status: done` and adds the dated `Komentar` (R13–R14). It ends with `COMMITTED <app-sha>` or `HALT`.

## Acceptance criteria

- [ ] Seam B test: `add-dev-loop` on a Project missing either other Installer stops and names it (AC3); after both, it installs idempotently.
- [ ] Manual check: a passed Ticket yields one App repo commit and one Project repo commit, both with the three trailers, nothing pushed (AC13).
- [ ] Manual check: the Ticket ends `done` with a `Komentar` holding Verdicts, coverage, Fix Round count, WARNs and the App commit sha, and `docs/tasks.md` agrees.
- [ ] `dev-commit` SKILL.md sets `disable-model-invocation: true`.
