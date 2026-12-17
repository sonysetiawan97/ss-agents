---
name: add-code-review-agent
description: Install test-gate-agent and its unit-test-gate and coverage-gate skills into a project-workflow Project. Use when the developer wants a Gate that runs an App's tests on a Ticket's changes.
disable-model-invocation: true
---

# Add code-review-agent

Run `node <this skill's folder>/install.mjs <project-root>`, with the Project root as the current directory unless the user names another. Do not copy files yourself.

The script refuses, and writes nothing, when `docs/project.md` or `docs/tasks/` is missing. Pass its message on and name `project-setup` or `project-task` as the fix.

It writes only paths that do not exist; an edited file is never overwritten. To take a newer version, the team deletes the path and runs this skill again.

Report which paths the script wrote and which it skipped.
