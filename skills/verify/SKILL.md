---
name: vblueprint-verify
description: Check traceability for a request — that every spec item is covered by a plan step, no plan step is orphaned, and (once implemented) every mapped file exists. Runs the deterministic engine check, then explains and optionally fixes gaps.
---

# vblueprint: verify

Run the **traceability check** that makes "the code follows the spec" mechanical rather than a matter
of opinion. Argument: a request id `REQ-<token>` (omit to check all) — `$ARGUMENTS`.

## Steps

1. **Run the engine check** (deterministic, not vibes):
   ```
   node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" verify --id REQ-<token>
   ```
   (Drop `--id` to verify every request.) It parses `plan.md`'s `file ↔ spec-id` table and `spec.md`'s
   items and reports, per request:
   - `uncoveredSpecItems` — spec items no plan step satisfies (under-alignment).
   - `orphanSteps` — plan steps that trace to no spec item (scope creep / over-alignment).
   - `missingFiles` — files the plan maps that don't exist on disk (only counted once status is
     `implemented`/`verified`).
   - `ok` — overall pass/fail.

2. **Interpret the report for the user** in plain language — which spec items are stranded, which
   steps are orphaned, which files are missing.

3. **Resolve gaps** (with the user's agreement on anything non-obvious):
   - uncovered spec item → add a plan step covering it (or, if the item is wrong, amend `spec.md`).
   - orphan step → trace it to a spec item, or cut it (and note why).
   - missing file → it wasn't implemented; finish it or correct the plan map.

4. **Re-run** the check until `ok` is true. Report the clean result.

## Rules

- This is the enforcement behind "source of truth." A green `verify` is required before a request is
  trustworthy as `verified`.
- If `node` isn't available, fall back to doing the same checks by reading `plan.md` and `spec.md`
  manually — but prefer the engine, which is exact.
