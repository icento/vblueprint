---
name: vblueprint-request
description: Manage a request's lifecycle — re-triage it to a different lane, cancel it, or mark it superseded by another. For changes the forward stage pipeline doesn't cover.
---

# vblueprint: request

Lifecycle management for an existing request — the operations that aren't part of the forward
stage pipeline. Argument: `<action> REQ-<token> [extra]` — `$ARGUMENTS`.

## Actions

- **retriage** `REQ-<token> <lane>` — move a request to a different lane (`trivial`/`feature`/`system`)
  when its true size becomes clear. Updates the lane and explains how the remaining stage path
  changes.
  ```
  node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" set --id REQ-<token> --lane <lane>
  ```

- **cancel** `REQ-<token> [reason]` — abandon a request that's no longer wanted. Sets status
  `cancelled`, records the reason as a note.
  ```
  node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" set --id REQ-<token> --status cancelled --note "<reason>"
  ```

- **supersede** `REQ-<token> by REQ-<other>` — mark a request replaced by another. Sets status
  `superseded`, notes the replacement.
  ```
  node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" set --id REQ-<token> --status superseded --note "superseded by REQ-<other>"
  ```

## Steps

1. Read `docs/.state.json`; confirm the target request exists. If not, list requests and ask.
2. Apply the action via the engine command above (it validates lane/status and writes atomically).
3. Mirror the change into the request's artifacts where relevant (e.g. add a short note to `spec.md`
   frontmatter or body explaining the cancellation/supersession), so the docs and state agree.
4. Confirm the new state and, for `retriage`, state the updated remaining stage path.

## Rules

- `cancelled` and `superseded` are terminal — such requests drop out of `vblueprint-status` and the
  SessionStart reminder, but their folder stays in `docs/` as a record (don't delete it).
- Re-triage only changes the lane; it doesn't undo completed stages. Downgrading a system-lane request
  mid-flight keeps the design/decisions already produced.
