---
name: add-dev-loop
description: Install dev-loop, commit-agent and dev-commit into a project-workflow Project that already has be-dev-agent and the review agents. Use when the developer wants Tickets committed after they pass.
disable-model-invocation: true
---

# Add dev-loop

Run `node <this skill's folder>/install.mjs <project-root>`, with the Project root as the current directory unless the user names another. Do not copy files yourself.

The script refuses, and writes nothing, when `docs/project.md` or `docs/tasks/` is missing, or `apps/` holds no App. Pass its message on and name `project-setup`, `project-task`, or cloning the App into `apps/<app>/` as the fix.

Agents, Code Rules, `agent-config.yml` and `scripts/` go to the Project root. Skills go into every App as `apps/<app>/skills/<name>/`, linked from its `.claude/skills/` and `.agents/skills/`, and listed in the App repo's `.git/info/exclude` so its `git status` stays clean. A new App: run this skill again.

It also refuses until `add-be-dev-agent` and `add-code-review-agent` have run, and names the one that is missing. Tell the user to run it first.

It writes only paths that do not exist; an edited file is never overwritten. To take a newer version, the team deletes the path and runs this skill again.

Report which paths the script wrote and which it skipped.
