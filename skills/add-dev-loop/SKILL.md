---
name: add-dev-loop
description: Install dev-loop, commit-agent and dev-commit into a project-workflow Project that already has be-dev-agent and the review agents. Use when the developer wants Tickets committed after they pass.
disable-model-invocation: true
---

# Add dev-loop

Run `node <this skill's folder>/install.mjs <app-root>`, where `<app-root>` is the current directory: the App folder `apps/<app>/` of a Project, unless the user names another App folder. Do not copy files yourself.

The script refuses, and writes nothing, when the folder is not `apps/<app>/` of a Project, or the Project root (`../../`) lacks `docs/project.md` or `docs/tasks/`. Pass its message on and name opening the App folder, `project-setup` or `project-task` as the fix.

Everything goes into this App: the Agents in `.claude/agents/`, the skills in `skills/<name>/` (linked from `.claude/skills/` and `.agents/skills/`), the Code Rules in `docs/code-rules/`, `agent-config.yml` and `scripts/gate.mjs`. Each installed path is listed in the App repo's `.git/info/exclude` so its `git status` stays clean. The Project root and other Apps are never written: run this skill in each App that needs it.

It also refuses until `add-be-dev-agent` and `add-code-review-agent` have run in this App, and names the one that is missing. Tell the user to run it first.

It writes only paths that do not exist; an edited file is never overwritten. To take a newer version, the team deletes the path and runs this skill again.

Report which paths the script wrote and which it skipped.
