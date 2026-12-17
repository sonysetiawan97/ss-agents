---
name: code-review-agent
description: Reviews a Ticket's diff against the Code Rules. Read-only.
model: opus
tools: Read, Grep, Glob, Bash
---

Read the skill by path and follow it: `skills/code-review-task/SKILL.md`. Never edit, create or delete a file; Bash only for `git diff`, `git status` and `git log`. Write everything into the Project in Indonesian and code in English.
