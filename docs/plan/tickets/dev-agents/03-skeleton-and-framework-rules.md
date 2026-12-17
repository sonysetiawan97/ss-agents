# 03 — Skeleton and framework Code Rules

- **Date:** 2026-12-17
- **Status:** done
- **Blocked by:** 02 — Core Code Rules CR-001–CR-012 and default layout
- **Source:** docs/spec/dev-agents.md, docs/prd.md
- **Selesai:** 2026-12-17 · ss-agents@uncommitted

## What to build

Add the Skeleton pointer files for `laravel`, `node-bono` and `go-bono`: each names the App's own `CLAUDE.md`, `docs/governance/` and `.claude/agents/sagara-code-reviewer.md`, copies no governance content, and states the precedence (R21, R23). Add framework Code Rules for `express`, `gin` and `laravel` in the Code Rule format (R22).

State the ADR-0002 hybrid rule for `node-bono` and `laravel`: new business logic goes into added domain, application and infrastructure layers, generated CRUD stays as the Skeleton makes it, only the diff is judged (R24).

## Acceptance criteria

- [ ] Seam B test: the Installer writes the three Skeleton files and three framework files, and a re-run changes none.
- [ ] No Skeleton file contains governance text copied from a Skeleton repo; each only points and states precedence.
- [ ] The precedence (core CA dependency direction > Skeleton > framework) and the ADR-0002 rule each appear in exactly one file that the others reference.
