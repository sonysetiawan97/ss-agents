---
name: sync-task
description: Claim the lowest-ID eligible todo Tickets from a folder and mark them in-progress for be-dev-agent. Use to take Tickets for dev work.
---

# Sync task

Arguments: `folder` (default `../../docs/tasks/dev/<app>/`, where `<app>` is the current folder's name), `count` (default 1).

The session runs in the App folder `apps/<app>/`; the Project root is `../../`. Tickets and `docs/tasks.md` live there and are read and updated there. The Code Rules (`docs/code-rules/`), `agent-config.yml` and `scripts/` are in the App folder.

Everything you write into the Project is in Indonesian.

## Steps

1. List every Ticket file under `folder`. A Ticket's ID is the first word after `# ` in its title line; `Status`, `Diblokir oleh` and `Penanggung Jawab` are fields in its header.
2. Resolve each ID in `Diblokir oleh` by reading that Ticket file, from any division under `../../docs/tasks/`. `Tidak ada.` means no blocker.
3. A Ticket is eligible when `Status` is `todo` and every blocker has `Status: done`. A blocker that does not resolve to a file is not done.
4. Sort the eligible Tickets by ID, lowest first, and take the first `count`. Fewer eligible than `count`: claim what exists and say how many were short.
5. Claim each Ticket in one edit: in the Ticket file set `Status` to `in-progress` and `Penanggung Jawab` to `be-dev-agent`; in the same edit set the `Status` cell of its row in `../../docs/tasks.md` to `in-progress`.
6. Report the claimed Ticket IDs and paths, or that none is eligible.

Never claim a Ticket whose blocker is not `done`. Never touch a Ticket whose `Status` is not `todo`.
