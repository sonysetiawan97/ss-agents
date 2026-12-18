---
name: code-review-task
description: Judge one Ticket's diff against the Code Rules, the Skeleton or framework rules, and the dev report's criteria map. Read-only. Use after the Gates pass.
---

# Code review task

Argument: the Ticket file and the dev report (changed-file list and the `Kriteria Penerimaan` → test map).

Read-only: change nothing.

The session runs in the App folder `apps/<app>/`; the Project root is `../../`. Tickets and `docs/tasks.md` live there and are read and updated there. The Code Rules (`docs/code-rules/`), `agent-config.yml` and `scripts/` are in the App folder.

## Steps

1. Read the Ticket. Its `Aplikasi` names the current App.
2. Read the diff of the App (`git diff` and untracked files from the changed-file list). Judge only these lines. Untouched code is never a finding, even when it breaks a rule.
3. Read the rules: `docs/code-rules/precedence.md`, every `cr-*.md`, and the file in `docs/code-rules/skeleton/` for the App's Skeleton (or in `docs/code-rules/framework/` when the App has none). Never rely on rule names from memory.
4. A Skeleton pointer file names the App's `CLAUDE.md`, `docs/governance/` and `.claude/agents/sagara-code-reviewer.md`. Read them; the reviewer's checklist is the Skeleton rules. Apply `precedence.md` when rules conflict.
5. Check every diff hunk against every rule. A broken rule is a finding: cite its ID (`CR-002`), the file and line, and the fix. Its `Severity` (`FAIL` or `WARN`) is the finding's severity.
6. Check the map. Every `Kriteria Penerimaan` line of the Ticket needs at least one test in the map, and that test must exist in the diff or the App. A line with no test is a `FAIL` finding.

## Report

WARN never blocks. The Verdict is the highest severity found: any `FAIL` → `FAIL`; else any `WARN` → `WARN`; else `PASS`.

End with exactly one line: `PASS`, `WARN` or `FAIL`, then the findings, one per line: `<rule ID or KRITERIA> <file>:<line> <problem>. <fix>.`
