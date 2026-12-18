---
name: add-code-review-agent
description: Install test-gate-agent and code-review-agent with their Gate and review skills into a project-workflow Project. Use when the developer wants Gates that test and review a Ticket's changes.
disable-model-invocation: true
---

# Add code-review-agent

Run `node <this skill's folder>/install.mjs <app-root>`, where `<app-root>` is the current directory: the App folder `apps/<app>/` of a Project, unless the user names another App folder. Do not copy files yourself.

The script refuses, and writes nothing, when the folder is not `apps/<app>/` of a Project, or the Project root (`../../`) lacks `docs/project.md` or `docs/tasks/`. Pass its message on and name opening the App folder, `project-setup` or `project-task` as the fix.

Everything goes into this App: the Agents in `.claude/agents/`, the skills in `skills/<name>/` (linked from `.claude/skills/` and `.agents/skills/`), the Code Rules in `docs/code-rules/`, `agent-config.yml` and `scripts/gate.mjs`. Each installed path is listed in the App repo's `.git/info/exclude` so its `git status` stays clean. The Project root and other Apps are never written: run this skill in each App that needs it.

It writes only paths that do not exist; an edited file is never overwritten. To take a newer version, the team deletes the path and runs this skill again.

Report which paths the script wrote and which it skipped.
