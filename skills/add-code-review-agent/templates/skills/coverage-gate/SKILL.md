---
name: coverage-gate
description: Measure line coverage of the domain and application files a Ticket changed. Use after unit-test-gate passes.
---

# Coverage gate

Argument: the Ticket file and the changed-file list (App paths) from the dev report.

The session runs in the App folder `apps/<app>/`; the Project root is `../../`. Tickets and `docs/tasks.md` live there and are read and updated there. The Code Rules (`docs/code-rules/`), `agent-config.yml` and `scripts/` are in the App folder.

## Steps

1. Read the Ticket. Its `Aplikasi` names the current App.
2. Read the App's coverage command and report path in `agent-config.yml`. No command → end `FAIL` with the finding "perintah coverage belum ada di agent-config.yml".
3. Run the command in the App folder (the current folder). It fails → end `FAIL`; quote the output verbatim.
4. Run `node scripts/gate.mjs coverage <report> <changed files>`. The files are relative to the App root. Add `--layers '<json>'` as in `unit-test-gate` step 4, and `--pass <n>` / `--warn <n>` only when `agent-config.yml` sets thresholds. Pass its JSON on unchanged; its `verdict` is the result.

## Report

End with exactly one line: `PASS`, `WARN` or `FAIL`, then the script JSON.
