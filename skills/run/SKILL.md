---
name: vblueprint-run
description: Orchestrate a request end-to-end — walk its triage lane's stage path automatically, advancing through each stage and pausing only at interactive (clarify) and gate (review) points. The hands-off way to drive a request from intake to verified.
---

# vblueprint: run

Drive a request through its whole lane automatically instead of invoking each stage by hand.
Argument: a request id `REQ-<token>`, or a new request description — `$ARGUMENTS`.

## Steps

1. **Resolve the request.**
   - If `$ARGUMENTS` is a `REQ-<token>`, load it from `docs/.state.json`.
   - If it's a description (or empty), run the `vblueprint-new` flow first (intake + triage + register),
     then continue with the new id.
   - If `docs/.state.json` is missing, run `vblueprint-init` first.

2. **Determine the remaining stage path** from the request's lane and current `status`:
   - **trivial:** implement → qa(light)
   - **feature:** clarify → plan → implement → qa
   - **system:** clarify → design → plan → review → implement → qa
   Skip any stage already completed (use `status` to resume mid-pipeline).

3. **Walk the path**, running each stage's skill in order:
   `vblueprint-clarify` · `vblueprint-design` · `vblueprint-plan` · `vblueprint-review` · `vblueprint-implement` ·
   `vblueprint-qa`. After each stage, confirm `status` advanced (the stage updates it via the engine).

4. **Pause at human checkpoints — do not auto-blow through them:**
   - **clarify** is interactive: actually ask the user the open questions and wait. Never invent
     answers to proceed.
   - **review** is a gate: if the `vblueprint-plan-reviewer` verdict is REVISE, stop, summarize what must
     change, and return to the indicated stage rather than implementing a flawed plan.
   - **qa**: if it ends OPEN (failing spec items / unresolved drift), stop and report; don't mark done.

5. **Report** a concise summary at the end: the id, lane, final status, artifacts written, and any
   checkpoint that halted the run.

## Rules

- The lane sets the ceremony — don't run system-lane stages on a trivial request or vice versa.
- Checkpoints exist to catch problems cheaply. Honor them; never paper over a REVISE or OPEN verdict
  to reach "verified".
- Each underlying stage is resumable, so a halted run can be continued later with another
  `/vblueprint:vblueprint-run REQ-<token>`.
