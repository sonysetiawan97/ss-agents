# 02 — Core Code Rules CR-001–CR-012 and default layout

- **Date:** 2026-12-17
- **Status:** done
- **Selesai:** 2026-12-17 · ss-agents@uncommitted
- **Blocked by:** 01 — Installer tracer: add-be-dev-agent, install.mjs and sync-task
- **Source:** docs/spec/dev-agents.md, docs/prd.md

## What to build

Write the v1 Code Rule set in `shared/` so the Installers write it into the Project's `docs/code-rules/`: one file per rule, `CR-001`–`CR-012`, each with `Aturan`, `Alasan`, `Severity`, `Cara Cek` and `Contoh` (❌/✅ in Node, PHP and Go), rule text in Indonesian and code in English (PRD R18–R19, R40). `CR-010` forbids comments except those a tool or the Skeleton requires.

Add the default layout as its own Code Rule (R20). The Installer writes the folder only where it is missing and never overwrites a rule the team edited (R5–R6).

## Acceptance criteria

- [x] Seam B test: after the Installer runs, `docs/code-rules/` holds the 12 rules and the layout rule; a re-run leaves an edited rule unchanged.
- [x] Every rule file has all five sections and a `Severity` of FAIL or WARN, checked by a test over the shared files.
- [x] Every rule's `Contoh` has a Node, a PHP and a Go example.
- [x] Rule IDs are unique and match their file names.
