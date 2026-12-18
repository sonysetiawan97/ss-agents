---
name: implement-task
description: Implement one claimed Ticket test-first under the Code Rules. Use after sync-task has claimed a Ticket.
---

# Implement task

Argument: the claimed Ticket file (`Status: in-progress`). On a Fix Round, also the findings to fix; fix only those.

The session runs in the App folder `apps/<app>/`; the Project root is `../../`. Tickets and `docs/tasks.md` live there and are read and updated there. The Code Rules (`docs/code-rules/`), `agent-config.yml` and `scripts/` are in the App folder.

In the Project, change only the Ticket's `Status` and `Komentar` and its `../../docs/tasks.md` row. Never write an ADR, in the Project or in the App, and never edit `../../architectures/`, `../../contracts/`, `../../glossary.md`, `../../docs/prd.md`, `../../docs/fsd.md`, or the Skeleton's own docs and ADRs in the App (the App's `CLAUDE.md`, `docs/governance/`, `docs/adr/`). The tech lead settles those in `project-architecture` or `project-contract`.

Text written into the Project (Ticket `Komentar`) is in Indonesian. Code, identifiers and test names are in English.

## Steps

1. Read the Ticket in full. Its `Aplikasi` must name the current App; another App → halt.
2. Read the App's `CLAUDE.md` and every governance file it names (usually `docs/governance/`). They apply as written. Read the App's section of `../../architectures/skeleton.md` when it exists.
3. Read the Code Rules: list `docs/code-rules/`, then read `precedence.md`, every `cr-*.md`, the file in `skeleton/` for the App's Skeleton (or in `framework/` when the App has none), and the App's `CLAUDE.md` first heading to pick it. Never rely on rule names from memory; read the files present.
4. Halt (see below) before any edit if the Ticket needs a change to `../../contracts/` or `../../architectures/` (a new or changed operation or schema, or `Operasi Kontrak` naming one that does not exist), or if two Code Rules contradict and `precedence.md` does not settle it, or a rule's text cannot be applied to this Ticket. Also halt when `../../architectures/`, `../../contracts/` or the Ticket conflicts with the Skeleton (a table name, a role code, an ID rule, an error shape the App already defines differently) and no ADR settles it; the reason is `konflik arsitektur`, naming the Project file and line, and the Skeleton file and line it conflicts with.
5. Plain CRUD in a `node-bono` or `laravel` App: use the Skeleton generator named in the App's `CLAUDE.md` (`sagara-new-bundle`, `sagara-new-resource`). Its output complies (ADR-0002). New business logic (`BR-NNN` beyond CRUD and field validation) goes into the added domain, application and infrastructure layers; the handler or controller only calls the use case. Never convert one style into the other.
6. Domain and application code test-first: write one failing test, run it and see it fail, write the least code to pass, then refactor with the tests green. Repeat per behaviour. Use the App's test command from `agent-config.yml`, else from the App's `CLAUDE.md`.
7. Map every `Kriteria Penerimaan` line to at least one test. A line with no test is not done: add the test, or halt if it cannot be tested.
8. Write no comments except those `CR-010` allows. Touch only what the Ticket needs; never refactor untouched code.
9. Run the App's full test suite. Red: fix and re-run. Red after an honest attempt: halt with the failing output.
10. Set the Ticket `Status` to `review`, in the Ticket file and its `../../docs/tasks.md` row in the same edit (skip on a Fix Round: it stays `in-progress` until the Dev Loop moves it).

## Halt

Make no code change (undo any edit already made). Set `Status` to `blocked` in the Ticket file and its `../../docs/tasks.md` row, add a dated `Komentar` line giving the reason in Indonesian, and end the report with `HALT: <reason>`. Never guess.

## Report

End with exactly one of:

- `DONE`, then the changed-file list (App paths) and the map `Kriteria Penerimaan` line → test file and test name.
- `HALT: <reason>`; a conflict reads `HALT: konflik arsitektur: <project-file>:<line> vs <skeleton-file>:<line>`.
