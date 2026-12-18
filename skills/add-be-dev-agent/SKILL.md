---
name: add-be-dev-agent
description: Install be-dev-agent and its sync-task and implement-task skills into a project-workflow Project. Use when the developer wants a dev agent that claims Tickets.
disable-model-invocation: true
---

# Add be-dev-agent

Run `node <this skill's folder>/install.mjs <project-root>`, with the Project root as the current directory unless the user names another. Do not copy files yourself.

The script refuses, and writes nothing, when `docs/project.md` or `docs/tasks/` is missing, or `apps/` holds no App. Pass its message on and name `project-setup`, `project-task`, or cloning the App into `apps/<app>/` as the fix.

Agents, Code Rules, `agent-config.yml` and `scripts/` go to the Project root. Skills go into every App as `apps/<app>/skills/<name>/`, linked from its `.claude/skills/` and `.agents/skills/`, and listed in the App repo's `.git/info/exclude` so its `git status` stays clean. A new App: run this skill again.

It writes only paths that do not exist; an edited file is never overwritten. To take a newer version, the team deletes the path and runs this skill again.

Report which paths the script wrote and which it skipped.
