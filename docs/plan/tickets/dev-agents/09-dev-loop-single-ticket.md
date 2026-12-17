# 09 — dev-loop: one Ticket end to end

- **Date:** 2026-12-17
- **Status:** done · unverified: 5 manual checks (need real Agents)
- **Selesai:** 2026-12-17 · ss-agents@uncommitted
- **Catatan review:** Suggestion [clean:error-handling] dev-loop SKILL.md steps 5 and 9: a HALT from an Agent only says stop and report; PRD R13 sets `blocked` with a dated `Komentar`, left to the Agent, not stated here.
- **Blocked by:** 04 — implement-task: complete be-dev-agent, 06 — coverage-gate, 07 — code-review-task and code-review-agent, 08 — add-dev-loop, dev-commit and commit-agent
- **Source:** docs/spec/dev-agents.md, docs/prd.md

## What to build

Add `dev-loop`, run in the main session, installed by `add-dev-loop`. For one Ticket: on first contact with an App it guesses the Skeleton from `apps/<app>/CLAUDE.md` and the manifest, proposes the test and coverage commands, and writes the App's `agent-config.yml` section after the user confirms (R38–R39). Preflight refuses uncommitted changes in the App or Project repo, an App branch in `protected_branches`, or an already red suite (R32). It then claims via `sync-task`, dispatches `be-dev-agent`, sets `review`, dispatches `test-gate-agent`, then `code-review-agent` only if tests are green, joins the findings, and on PASS dispatches `commit-agent` (R25, R31). Each agent runs in a fresh context; other runtimes use a headless process. The final report lists the result and suggests a MR/PR to `dev` (R35).

## Acceptance criteria

- [ ] Manual check: in the fixture Project on a `feat/` branch, `dev-loop` takes one `todo` Ticket to `done` with two commits.
- [ ] Manual check: on `main` or `dev`, the loop does not start (AC11, refusal part).
- [ ] Manual check: uncommitted changes in either repo, or a red suite, stop the loop before any Ticket is claimed (AC12).
- [ ] Manual check: first contact with an App asks to confirm the Skeleton and commands, and writes them to `agent-config.yml`.
- [ ] Manual check: with tests red, `code-review-agent` is not dispatched (AC6).
