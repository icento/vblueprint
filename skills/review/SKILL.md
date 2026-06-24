---
name: vblueprint-review
description: Stage 5 — adversarially verify the plan against the spec and design before any code is written. Delegates to the vblueprint-plan-reviewer subagent to find under-alignment (missing) and over-alignment (extra). Writes review.md.
---

# vblueprint: review

Verify the **plan** against the spec and design *before* implementation. The goal is to catch
under-alignment and over-alignment now, when fixes are free. Argument: `REQ-<token>` — `$ARGUMENTS`.

## Steps

1. **Load context.** Read `docs/.state.json`, `spec.md`, `design.md` (if present), and `plan.md`.

2. **Delegate to the `vblueprint-plan-reviewer` subagent** for an independent, adversarial pass. The implementer
   must not review its own plan. Ask the reviewer to judge:
   - **Under-alignment** — spec items or design elements the plan fails to cover, or covers weakly.
   - **Over-alignment** — steps that do more than the spec asks (gold-plating, scope creep,
     speculative generality). Each must trace to a spec id or be cut.
   - **Misalignment** — steps that contradict a design decision (`ADR-*`), data model (`DM-*`), or
     wireframe contract (`WF-*`).
   - **Soundness** — ordering, missing prerequisites, risky assumptions, untestable steps.

3. **Write `review.md`** with a verdict per finding: `{spec/design ref, issue, under|over|mis|sound,
   severity, recommendation}`. End with an overall verdict: **PASS** / **REVISE**.

4. **Act on the verdict.**
   - REVISE → summarize required changes and send the user back to `/vblueprint:vblueprint-plan` (or `:design` /
     `:clarify` if the gap is upstream). Do not proceed to implement.
   - PASS → set `status: reviewed` in the artifact frontmatter, then
     `node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" set --id REQ-<token> --status reviewed --stage reviewed`;
     hand off to `/vblueprint:vblueprint-implement REQ-<token>`.

## Rules

- Be a skeptic, not a rubber stamp: push the reviewer to search hard before concluding a plan is
  clean. But the verdict is decided by **severity, not finding count** — REVISE on ≥1 high-severity
  finding (or a compounding cluster of mediums); otherwise PASS, recording low/medium findings as
  advice. A genuinely clean plan is an acceptable PASS; don't inflate cosmetics to look diligent.
- Cheaper to fix a plan than a codebase. Take this gate seriously.
