---
name: dev-commit
description: Commit a passed Ticket in two commits, the code in the App repo and the Ticket update in the Project repo. Never pushes. Run by commit-agent after the Gates and the review pass.
disable-model-invocation: true
---

# Dev commit

Arguments: the Ticket file, the dev report's changed-file list, and the Gate and review results: each Verdict, the coverage percentage, the Fix Round count and the WARN list.

Everything you write into the Project (commit messages, `Komentar`) is in Indonesian, except the commit type, trailer keys, IDs and the model name. Commit on the current branch. Stage files by name, never `git add -A` or `git add .`. Never push, never create a branch.

The session runs in the App folder `apps/<app>/`; the Project root is `../../`. Tickets and `docs/tasks.md` live there and are read and updated there. The Code Rules (`docs/code-rules/`), `agent-config.yml` and `scripts/` are in the App folder.

## Message

Use `../../skills/project-commit/templates/commit-message.txt` when it exists, else `templates/commit-message.txt` next to this skill. Follow it exactly: same lines, same order.

| Part | Rule |
|---|---|
| `tipe` | `feat` for new behavior, `fix` for a correction, `refactor` for none |
| `scope` | the Ticket's sub-feature as `f-NN-NN` |
| `ringkasan` | imperative, lowercase, no closing period; first line at most 72 characters |
| `isi` | the why, taken from the Ticket's `Tujuan`, wrapped at 72 characters |
| `Tiket:` | the Ticket's full ID |
| `ID-Project:` | `ID Project` from `../../docs/project.md` |
| `Co-Authored-By:` | the exact name of your own model and its provider's noreply email |

No `{{` may remain in a message.

## Steps

1. Read the Ticket. Its `Aplikasi` names the current App. Read `ID Project` from `../../docs/project.md`.
2. App repo: in the App folder, stage the changed files by name from the list, then commit with the message. Record the sha (`git rev-parse HEAD`). A failed commit: `HALT <reason>`, change nothing else.
3. Ticket: set `Status` to `done` and `Penanggung Jawab` unchanged. Append under `## Komentar` a dated entry (`YYYY-MM-DD`) holding each Gate's Verdict, the coverage percentage, the Fix Round count, the WARN list and the App commit sha. In the same edit set the `Status` cell of the Ticket's row in `../../docs/tasks.md` to `done`.
4. Project repo: with `git -C ../..`, stage the Ticket file and `docs/tasks.md` by name (paths relative to the Project root), then commit with a message from the template. Its `Tiket:` line names the same Ticket and its `isi` names the App commit sha.
5. Never touch `apps/` in the Project commit; each App is its own repo.

## Report

End with exactly one line: `COMMITTED <app-sha>` or `HALT <reason>`.
