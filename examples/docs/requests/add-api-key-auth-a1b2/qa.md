---
id: REQ-a1b2
artifact: qa
status: verified
updated: 2026-06-23T15:30:00.000Z
---

# QA — Add API key authentication to the public API

> Adversarial verification of the implementation against spec, plan, and the system contracts it
> touches (`API-things`, `DM-api-key`, `security.md`).

## Spec conformance

| Spec id | Result | Evidence |
|---------|--------|----------|
| REQ-a1b2-01 | pass | `test/auth.test.js` "rejects missing key (401)" and "accepts valid key (200)" green; middleware applied in `src/routes/index.js`. |
| REQ-a1b2-02 | pass | "revoked key returns 401" green; `findActiveByHash` filters on `revoked_at IS NULL`. |
| REQ-a1b2-03 | pass | Store writes only `hash` (SHA-256); compare uses `crypto.timingSafeEqual`; log assertion confirms raw key absent. |

## Drift report

- All changed files (`src/models/api-key.js`, `src/middleware/auth.js`, `src/routes/index.js`,
  `test/auth.test.js`) appear in the `plan.md` map. `DM-api-key` fields used match
  `system/data-model/api-key.md`. Endpoints match `API-things` / `API-health` (path, method, auth,
  status codes), and the auth path honors every rule in `system/security.md`. No divergence.

## Bugs found

| Severity | Bug | Status |
|----------|-----|--------|
| high | Initial draft compared keys with `===` (timing leak) — violates REQ-a1b2-03 | fixed (switched to `crypto.timingSafeEqual`) |
| low | Missing-header case threw instead of returning 401 | fixed (guard added) |

## Verdict

**VERIFIED** — all three spec items pass with evidence, no drift, tests green.
