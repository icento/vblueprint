---
name: vblueprint-implement
description: Stage 6 — implement the plan as simple, working, highly polished code that follows the spec and design exactly. Traces each change to spec ids; amends the spec upward if reality contradicts it.
---

# vblueprint: implement

Build it. Argument: `REQ-<token>` — `$ARGUMENTS`.

## Steps

1. **Load context.** Read `docs/.state.json`, `spec.md`, `plan.md`, and the referenced `design.md` /
   `system/` artifacts. The docs are the source of truth — **follow them, don't reinvent**.

2. **For the trivial lane** (no spec/plan): make the focused change directly, then run a light check
   (build/tests/lint as available) and add a one-line note to the request folder. Skip the rest.

3. **Work the plan in order.** For each step:
   - Implement the smallest change that fully satisfies its spec id(s). Match the surrounding code's
     style, naming, and idioms.
   - Keep it **simple, working, and polished** — no speculative abstraction, no gold-plating beyond
     the spec, but clean, complete, and production-quality (errors handled, edge cases covered).
   - Reference the request id in commit messages: `[REQ-<token>] ...`.

4. **Honor traceability.** Implement exactly the `file ↔ spec-id` map from the plan. If you need to
   touch files or add behavior the plan didn't list, stop and update `plan.md` first — no silent
   scope expansion.

5. **Feedback up.** If implementation reveals the spec/design is wrong, incomplete, or infeasible,
   **amend `spec.md` / `design.md` (and the relevant `system/` artifacts)** and note why. The docs
   must stay the truth — never let code and docs silently diverge.

6. **Update state.** When the plan is fully implemented, set `status: implemented` in the artifact
   frontmatter, then
   `node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" set --id REQ-<token> --status implemented --stage implemented`.
   On the **system lane** the engine gates this transition: it's rejected unless `review.md` records
   verdict `PASS`. If it's blocked, the plan never cleared review — go back through `/vblueprint:vblueprint-review`
   rather than forcing it (a justified exception can be recorded with `set … --override "<reason>"`).
   Hand off to `/vblueprint:vblueprint-qa REQ-<token>`.

## Rules

- Source of truth wins. If code and docs disagree, either the code is wrong or the docs are stale —
  resolve it explicitly, don't drift.
- Build/run/test what you change. Report failures honestly with their output; don't claim done on red.
