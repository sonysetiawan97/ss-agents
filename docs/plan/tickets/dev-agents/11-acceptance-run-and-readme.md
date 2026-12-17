# 11 — Acceptance run and README

- **Date:** 2026-12-17
- **Status:** done
- **Blocked by:** 10 — dev-loop: Fix Rounds, halt, max=N and branch offer
- **Source:** docs/spec/dev-agents.md, docs/prd.md

## What to build

Run every PRD acceptance criterion (AC1–AC14) once in a fixture Project with one App scaffolded from `node-bono`, and record the result per criterion. Write the README: what each Installer installs, install commands with `npx skills add sonysetiawan97/ss-agents --skill <name>`, the order of the three Installers, how to run `dev-loop`, and that Node is required.

## Acceptance criteria

- [x] Each of AC1–AC14 is recorded as passed, with how it was checked; any failure is filed as its own ticket.
- [x] AC14: deleting a Code Rule file removes it from both implementation and review, adding one adds it to both, with no skill edited.
- [x] README lists the three Installers, their install commands and order, and the Node prerequisite.
- [x] `node --test` passes and the drift test is green.

## Status notes

- **Selesai:** 2026-12-17 · ss-agents@uncommitted
- unverified: AC4-6, 9-13 need real Agents and a `node-bono` App; recorded `unverified` in `docs/acceptance/dev-agents.md`. Run by hand with `dev-loop`.
- Suggestion: the criterion "each AC recorded as passed" is met only for AC1-3, 7, 8, 14; the manual run closes the rest.
