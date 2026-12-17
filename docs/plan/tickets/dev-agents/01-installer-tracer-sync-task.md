# 01 — Installer tracer: add-be-dev-agent, install.mjs and sync-task

- **Date:** 2026-12-17
- **Status:** done
- **Selesai:** 2026-12-17 · ss-agents@uncommitted
- **Catatan status:** review HAS SUGGESTIONS (2). (1) [clean:tests] test/install.test.mjs:24 satu test menegaskan banyak konsep (agent, skill, config, baris AGENTS.md, idempotensi); pecah per konsep. (2) [clean:function-size] skills/add-be-dev-agent/install.mjs: skrip top-level mencampur penyalinan template dan penyuntikan baris Peta Folder; ekstrak fungsi per tugas.
- unverified: manual check sync-task (AC5) adalah prompt skill, belum dijalankan oleh agent mana pun.
- **Blocked by:** None — can start immediately
- **Source:** docs/spec/dev-agents.md, docs/prd.md

## What to build

Lay the repo out like `ss-skills`: installable skills under `skills/`, content shared by more than one Installer in `shared/`, a sync script that copies `shared/` into each Installer, and a drift test that fails when a copy differs (Seam C).

Build `install.mjs <project-root>` (Seam B) and the first Installer, `add-be-dev-agent`, whose SKILL.md runs it. Running it in a `project-workflow` Project installs the `be-dev-agent` definition (default model `sonnet`) into `.claude/agents/` and the `sync-task` skill into the Project's `skills/`, writes an empty `agent-config.yml`, and adds the missing `Peta Folder` rows to `AGENTS.md` (PRD R1–R9, R38).

`sync-task` works end to end: from a folder (default `docs/tasks/dev/`) and a count (default 1), it claims the lowest-ID `todo` Tickets whose `Diblokir oleh` are all `done`, setting `Status: in-progress` and `Penanggung Jawab: be-dev-agent` in the Ticket file and its `docs/tasks.md` row in the same edit (R10–R12). Text written into the Project is Indonesian (R40).

Tests run with `node --test` against a fixture Project shaped like `project-setup` output.

## Acceptance criteria

- [ ] Seam B test: running the Installer on the fixture Project writes the agent, the skill, `agent-config.yml` and the `AGENTS.md` rows; a second run changes no file (AC1, this Installer's part).
- [ ] Seam B test: an edited installed file survives a re-run untouched.
- [ ] Seam B test: a folder without `docs/project.md` or `docs/tasks/` is refused with a message naming `project-setup` or `project-task`, and nothing is written (AC2).
- [ ] Seam C test: the drift test fails when an Installer's copy of a `shared/` file differs, and passes after the sync script runs.
- [ ] Manual check: in the fixture Project, `sync-task` claims only an eligible Ticket and never one whose blocker is not `done` (AC5); the Ticket file and `docs/tasks.md` row agree.
- [ ] `add-be-dev-agent` SKILL.md sets `disable-model-invocation: true` (R9).
