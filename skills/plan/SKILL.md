---
name: vblueprint-plan
description: Stage 4 — turn spec (+ design) into a comprehensive, ordered implementation plan with an explicit file ↔ spec-id traceability map. Writes plan.md.
---

# vblueprint: plan

Turn the spec and design into a concrete, ordered **implementation plan**. Argument: `REQ-<token>` —
`$ARGUMENTS`.

## Steps

1. **Load context.** Read `docs/.state.json`, `spec.md`, and (if present) `design.md` plus the
   referenced `system/` artifacts.

2. **Write `plan.md`** with:
   - **Approach** — the implementation strategy in a few sentences; simplest design that satisfies the
     spec. Call out anything explicitly deferred.
   - **Ordered steps** — each step is small and independently checkable. For each step list the
     **target files** and the **spec id(s)** it satisfies. This `file ↔ spec-id` map is mandatory —
     it's what makes drift checkable and what QA and review key off.
   - **Data / interface changes** — concrete shapes, signatures, migrations, referencing `DM-*`.
   - **Test strategy** — what proves each spec item works.
   - **Risks & rollback** — what could break and how to back out.

3. **Coverage check.** Every spec item `REQ-<token>-NN` must appear in at least one step's map. Every
   step must trace to at least one spec item — a step that serves no spec item is scope creep; drop it
   or amend the spec. List any spec items not yet covered and resolve before finishing.

4. **Update state.** Set `status: planned` in the artifact frontmatter, then
   `node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" set --id REQ-<token> --status planned --stage planned`.
   Then run `/vblueprint:vblueprint-verify REQ-<token>` to confirm the plan covers every spec item with no
   orphan steps before moving on.

5. **Hand off:** system lane → `/vblueprint:vblueprint-review REQ-<token>` (verify the plan before building);
   feature lane → `/vblueprint:vblueprint-implement REQ-<token>`.

## Rules

- Simple, working, polished — not clever. The plan should read like the smallest thing that fully
  satisfies the spec.
- No orphan steps and no uncovered spec items. Traceability is the whole point.
