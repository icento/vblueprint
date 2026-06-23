---
name: vblueprint-clarify
description: Stage 2 — interactively clarify a request into a consolidated spec. Ask open questions, surface and clear assumptions, push back on weak ideas, then write spec.md. Runs on the main thread (interactive).
---

# vblueprint: clarify

Turn a raw request into a rigorous, consolidated **spec**. This stage is **interactive** — do it on
the main thread, talking with the user. Argument: a request id like `REQ-<token>` — `$ARGUMENTS`.

## Steps

1. **Load context.** Read `docs/.state.json` and the request's `spec.md`. If no id is given, list
   in-flight requests and ask which one. Read relevant `system/` docs so questions are informed.

2. **Interrogate the request.** Do not accept it at face value. In a focused round (batch related
   questions; don't drip one at a time):
   - **Open questions** — what's genuinely undecided? Ask the highest-leverage ones first.
   - **Assumptions** — state the assumptions you're making explicitly and get them confirmed or
     corrected. Unstated assumptions are where specs fail.
   - **Push back** — if part of the request is vague, contradictory, over-scoped, or likely the wrong
     solution to the real problem, say so and propose an alternative. Disagree honestly.
   - **Boundaries** — what is explicitly *out* of scope? Non-goals prevent over-building.
   Prefer `AskUserQuestion` for crisp either/or forks; use prose for open-ended ones.

3. **Consolidate into `spec.md`** once the picture is clear. Write:
   - **Problem** — the real underlying need, not the requested mechanism.
   - **Goals / Non-goals.**
   - **Spec items** — numbered, testable acceptance criteria. Each gets a stable id `REQ-<token>-NN`
     and is phrased so QA can later verify it objectively.
   - **Constraints & assumptions** (the confirmed ones).
   - **Open risks** — anything still uncertain, flagged not hidden.

4. **Update state.** Set the spec's frontmatter `status: clarified`, then update the engine (writes
   `.state.json` atomically and records the spec-item ids):
   ```
   node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" set --id REQ-<token> --status clarified \
     --stage clarified --spec-items REQ-<token>-01,REQ-<token>-02
   ```

5. **Hand off:** feature lane → `/vblueprint:vblueprint-plan REQ-<token>`; system lane → `/vblueprint:vblueprint-design
   REQ-<token>`.

## Rules

- Quality of the spec is the quality of everything downstream — invest here.
- Every spec item must be **verifiable**. If you can't imagine how QA would check it, it's not done.
- Don't start designing or planning here. Clarify only.
