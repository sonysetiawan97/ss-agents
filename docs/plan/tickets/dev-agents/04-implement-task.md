# 04 — implement-task: complete be-dev-agent

- **Date:** 2026-12-17
- **Selesai:** 2026-12-17 · /Volumes/workspace/ss/skills/ss-agents@uncommitted
- **Status:** done
- unverified: manual check fixture node-bono Ticket ends DONE (AC1); manual check contracts/ Ticket ends HALT (AC2); both need a real agent run. AC3 (no comments) is by CR-010 reference in the skill only.
- **Blocked by:** 02 — Core Code Rules CR-001–CR-012 and default layout, 03 — Skeleton and framework Code Rules
- **Source:** docs/spec/dev-agents.md, docs/prd.md

## What to build

Write `implement-task` and finish `be-dev-agent` so that, given a claimed Ticket, the agent reads the App's `CLAUDE.md` and the governance it names, reads the Code Rules that apply to the App, implements test-first (red → green → refactor) for domain and application code, maps every `Kriteria Penerimaan` line to at least one test, and ends with `DONE` plus the changed-file list and the criteria → test map (R15–R16).

It halts with `HALT: <reason>` and never guesses when the Ticket needs `contracts/` or `architectures/` changed, or a Code Rule is ambiguous (R17). For plain CRUD in `node-bono` or `laravel` it uses the Skeleton generator (ADR-0002).

## Acceptance criteria

- [ ] Manual check in a fixture Project with a `node-bono` App: a Ticket with one `BR-NNN` ends `DONE` with the rule in a domain entity, a use case, a repository, and a bundle that only calls the use case, each criterion mapped to a test.
- [ ] Manual check: a Ticket that needs a new operation in `contracts/` ends `HALT` with that reason and no code change.
- [ ] The written code has no comments other than those `CR-010` allows.
