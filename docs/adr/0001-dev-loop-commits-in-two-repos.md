# Dev Loop commits, in two repos, without calling project-commit

On PASS, the Dev Loop commits through its own `dev-commit` skill: the code in the App repo `apps/<app>/`, then the Ticket file and `docs/tasks.md` in the Project repo, so one Ticket makes two commits. `code-review-agent` stays read-only, so it can be trusted to judge, and `be-dev-agent` never approves its own work. `project-commit` is not called, because it asks the user to confirm, is model-invocation-disabled, and never commits in `apps/<app>/`. `dev-commit` reuses its message template `skills/project-commit/templates/commit-message.txt` when present, so both commits keep the `Tiket:`, `ID-Project:` and `Co-Authored-By:` trailers. Nothing is pushed.

## Considered Options

- **Reviewer commits** (as `ss-review-commit-001`): rejected; a reviewer that writes is no longer read-only.
- **Dev commits after PASS**: rejected; the author would close its own review.
- **Call `project-commit`**: rejected; it is interactive and does not reach the App repo.

## Consequences

- PASS moves the Ticket straight to `done`, not `review`, so Tickets blocked by it become eligible in the same run; a human reopens a Ticket through a `Komentar`.
