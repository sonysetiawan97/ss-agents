# 10 — dev-loop: Fix Rounds, halt, max=N and branch offer

- **Date:** 2026-12-17
- **Status:** done · unverified: 4 manual checks (need real Agents)
- **Selesai:** 2026-12-17 · ss-agents@uncommitted
- **Suggestion:** SKILL.md step 8 hardcodes "(2)" next to `fix_rounds`; the number lives in Agent Config only.
- **Blocked by:** 09 — dev-loop: one Ticket end to end
- **Source:** docs/spec/dev-agents.md, docs/prd.md

## What to build

Extend `dev-loop`: FAIL findings go back to `be-dev-agent` as a Fix Round with the Ticket back at `in-progress`, at most 2 per Ticket; the third FAIL halts (R13, R34). A halt sets the Ticket `blocked` with a `Komentar`, stops the whole run, and leaves the trees untouched. With `max=N` it claims one Ticket per iteration and re-lists eligible Tickets after each commit (R30). On a protected branch it suggests `feat/<ticket-id>-<slug>` and creates it in the App repo only when the user agrees (R33).

## Acceptance criteria

- [ ] Manual check: with two `todo` Tickets, the second blocked by the first, `dev-loop max=2` commits both in order, each in two commits, both `done` with a `Komentar` (AC4).
- [ ] Manual check: a Ticket that fails three times ends `blocked`, nothing is committed for it, no later Ticket starts (AC10).
- [ ] Manual check: one FAIL then PASS ends `done` with Fix Round count 1 in the `Komentar`.
- [ ] Manual check: on a protected branch the loop suggests the `feat/` name and creates it only after the user agrees (AC11).
