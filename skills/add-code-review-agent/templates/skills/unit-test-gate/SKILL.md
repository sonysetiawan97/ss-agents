---
name: unit-test-gate
description: Run an App's whole test suite and check the changed files have tests. Use after a Ticket is implemented.
---

# Unit test gate

Argument: the Ticket file and the changed-file list (App paths) from the dev report.

The session runs in the App folder `apps/<app>/`; the Project root is `../../`. Tickets and `docs/tasks.md` live there and are read and updated there. The Code Rules (`docs/code-rules/`), `agent-config.yml` and `scripts/` are in the App folder.

## Steps

1. Read the Ticket. Its `Aplikasi` names the current App.
2. Read the App's test command in `agent-config.yml`. No command → end `FAIL` with the finding "perintah test belum ada di agent-config.yml".
3. Run it in the App folder (the current folder). Any red test → end `FAIL`; quote the runner's failure output verbatim, unchanged and unsummarised. Skip step 4.
4. Run `node scripts/gate.mjs changes <changed files>`. The files are relative to the App root. Pass `--layers '<json>'` when the App's Skeleton layout replaces the default layout in `docs/code-rules/cr-013-default-layout.md`; the map is `{"<layer>": ["<path prefix>"]}` for `domain`, `application`, `infrastructure`, `presentation`. Pass its JSON on unchanged; its `verdict` is the result.

## Report

End with exactly one line: `PASS`, `WARN` or `FAIL`, then the findings (test failure output, or the script JSON).
