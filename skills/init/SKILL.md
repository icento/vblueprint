---
name: vblueprint-init
description: Scaffold the vblueprint docs/ source-of-truth tree (system/, requests/, .state.json) in the current repo. Run once per repo before using other vblueprint skills.
---

# vblueprint: init

Scaffold the canonical source-of-truth tree in the **current repository's** `docs/` directory.

## Steps

1. **Run the engine** (deterministic and idempotent — it copies the template skeletons and writes an
   empty registry, and refuses to clobber an existing setup):
   ```
   node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" init
   ```
   - On `{ "already": true }` → vblueprint is already initialized; do not overwrite anything. Run a quick
     `/vblueprint:vblueprint-status` summary instead and stop.
   - On success it copies the whole `templates/system/` skeleton (minus `_`-prefixed authoring
     templates) into `docs/system/` — namely `architecture.md`, `tech-stack.md`, `security.md`,
     `data-model/index.md`, `api/index.md`, `interactions/index.md`, `decisions/README.md`,
     `wireframes/README.md` — plus `docs/requests/README.md` and `docs/.state.json` =
     `{ "version": 1, "requests": {} }`.

2. **Fallback if `node` is unavailable:** create the same structure by hand from the templates at
   `${CLAUDE_PLUGIN_ROOT}/templates/` (copy `templates/system/` minus any `_`-prefixed authoring
   templates, `templates/request/README.md` → `docs/requests/README.md`, and `templates/state.json` →
   `docs/.state.json`). Never add a `nextId` / counter field.

3. **Suggest gitignore** for the optional viewer: recommend adding `docs/.viewer/` to `.gitignore`
   (don't create the viewer now — that's `/vblueprint:vblueprint-view`).

4. **Report** what was created and point the user to the next step:
   - new/greenfield work → `/vblueprint:vblueprint-new` to open a request.
   - existing codebase → `/vblueprint:vblueprint-adopt` to backfill `docs/system/` from current reality first.

## Rules

- Plain Markdown only. No framework files, no Next.js, no Fumadocs install at init time.
- Do not invent product content — the templates are skeletons the workflow fills in over time.
- Idempotent: re-running must never clobber existing docs.
