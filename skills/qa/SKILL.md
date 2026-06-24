---
name: vblueprint-qa
description: Stage 7 — QA/QC the implementation against the spec, plan, and wireframe contracts. Delegates to the vblueprint-qa-auditor subagent to find bugs and spec/design drift, fixes them, and writes qa.md.
---

# vblueprint: qa

Verify the implementation does what the spec says, find and fix bugs, and confirm the code hasn't
drifted from the source of truth. Argument: `REQ-<token>` — `$ARGUMENTS`.

## Steps

1. **Load context.** Read `docs/.state.json`, `spec.md`, `plan.md`, `design.md`/`system/` artifacts,
   and the actual implementation diff.

2. **Delegate to the `vblueprint-qa-auditor` subagent** for an independent adversarial pass — the implementer
   doesn't grade its own homework. Ask it to check:
   - **Spec conformance** — each spec item `REQ-<token>-NN` actually satisfied; demonstrate how.
   - **Drift** — every file claims to follow `plan.md`'s map; every wireframe `WF-*` **Components**
     entry exists in code and binds to the right `DM-*` field; every endpoint matches its `API-*`
     contract; no behavior contradicts an `ADR-*` or a rule in `system/security.md`.
   - **Bugs** — edge cases, error paths, race conditions, incorrect logic, missing validation.
   - **Quality** — does it actually run? Tests/build/lint green? Polish gaps?

3. **Write `qa.md`**: a checklist of spec items (pass/fail with evidence), a drift report, and a list
   of bugs found with severity.

4. **Fix what's found.** Address bugs and drift directly (or, if a fix changes intended behavior,
   amend the spec/design upward and note it). Re-run the relevant checks until green. Record fixes in
   `qa.md`.

5. **Verdict & state.** First run `node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" verify --id REQ-<token>`
   — it must be `ok` (every spec item covered, no orphan steps, all mapped files exist). If all spec
   items pass, no drift remains, and verify is green, set `verdict: VERIFIED` (and `status: verified`)
   in the artifact frontmatter, then
   `node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" set --id REQ-<token> --status verified --stage verified`.
   Otherwise write `verdict: OPEN`, leave it open with the outstanding items listed, and tell the user
   what remains. The engine **gates** this transition: `--status verified` is rejected unless `qa.md`
   records `VERIFIED` and `verify` is clean — don't force it; resolve the gap. A genuine, documented
   exception can be recorded with `set … --override "<reason>"`, which is logged in state, not hidden.

## Rules

- Adversarial, not confirmatory — actively try to break it and to catch divergence from the docs.
- "Verified" means *demonstrated*: every spec item has evidence, every check is green. Don't claim it
  otherwise.
