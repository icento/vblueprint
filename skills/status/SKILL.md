---
name: vblueprint-status
description: Show all vblueprint requests, their lane, current stage, and what action comes next. Use to see in-flight work or resume after a break.
---

# vblueprint: status

Report the state of all vblueprint work in this repo.

## Steps

1. **Pull the state via the engine** (or read `docs/.state.json` directly if `node` is unavailable):
   ```
   node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" list --all
   ```
   If there's no `docs/.state.json`, tell the user to run `/vblueprint:vblueprint-init` and stop.

2. For each request entry, render a row: `REQ-<token>` · title · lane · stage · status.

3. Group by status so in-flight work is obvious (anything not `verified`).

4. For each in-flight request, state the **next action** based on lane and current stage:
   - trivial: `intake → implement → qa(light) → verified`
   - feature: `clarified → planned → implemented → verified` (skills: clarify, plan, implement, qa)
   - system: `clarified → designed → planned → reviewed → implemented → verified`
     (skills: clarify, design, plan, review, implement, qa)

5. If a request's on-disk artifacts disagree with `.state.json` (e.g. `plan.md` exists but stage says
   `clarified`), flag the inconsistency and suggest reconciling — `.state.json` and the docs should
   agree.

## Rules

- Read-only. Never mutate state here.
- Keep output compact: a table plus a short "next action" line per in-flight request.
