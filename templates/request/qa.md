---
id: REQ-<token>
artifact: qa
status: <verified|open>
verdict: <VERIFIED|OPEN>
updated: <iso>
---

# QA — <title>

> Adversarial verification of the implementation against spec, plan, and the system contracts it
> touches (`API-*`, `WF-*`, `DM-*`, `security.md`).

## Spec conformance

| Spec id | Result | Evidence |
|---------|--------|----------|
| REQ-<token>-01 | pass\|fail | _code path / test / behavior_ |

## Drift report

_Any code↔docs divergence: file changed outside the plan map, missing `WF-*` component, an endpoint
not matching its `API-*` contract (path/auth/shape), behavior contradicting an `ADR-*`, `DM-*`, or a
rule in `system/security.md`. Empty = no drift._

## Bugs found

| Severity | Bug | Status |
|----------|-----|--------|
| high\|med\|low | _description / repro_ | fixed\|open |

## Verdict

**<VERIFIED | OPEN>** — _VERIFIED requires every spec item passing with evidence, no drift, checks
green. If OPEN, list outstanding items._
