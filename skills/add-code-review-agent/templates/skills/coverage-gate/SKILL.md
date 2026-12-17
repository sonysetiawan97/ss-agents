---
name: coverage-gate
description: Measure line coverage of the domain and application files a Ticket changed. Use after unit-test-gate passes.
---

# Coverage gate

Argument: the Ticket file and the changed-file list (App paths) from the dev report.

## Steps

1. Read the Ticket. Its `Aplikasi` names the App at `apps/<app>/`.
2. Read the App's coverage command and report path in `agent-config.yml`. No command → end `FAIL` with the finding "perintah coverage belum ada di agent-config.yml".
3. Run the command in the App folder. It fails → end `FAIL`; quote the output verbatim.
4. From the App folder, run `node ../../scripts/gate.mjs coverage <report> <changed files>` (`scripts/` is at the Project root). The files are relative to the App root. Add `--layers '<json>'` as in `unit-test-gate` step 4, and `--pass <n>` / `--warn <n>` only when `agent-config.yml` sets thresholds. Pass its JSON on unchanged; its `verdict` is the result.

## Report

End with exactly one line: `PASS`, `WARN` or `FAIL`, then the script JSON.
