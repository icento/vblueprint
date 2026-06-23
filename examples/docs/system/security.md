# Security & compliance

> The system's security posture as source of truth. QA verified the implementation against it
> (see the request's `qa.md`).

## Authentication

API-key authentication on protected surfaces (`API-things`). The caller presents an `x-api-key`
header; the middleware (`src/middleware/auth.js`) hashes it (SHA-256) and looks up a matching,
non-revoked `DM-api-key`. `API-health` is intentionally public. (REQ-a1b2-01, REQ-a1b2-02)

## Authorization

Binary: a valid key grants access to all protected routes. No roles or scopes yet (explicit non-goal
in `REQ-a1b2`); a later request introduces them if needed.

## Data protection

| Concern         | Approach                                              | Notes |
|-----------------|------------------------------------------------------|-------|
| In transit      | TLS terminated at the edge (deployment concern)      |       |
| At rest         | Only the SHA-256 `hash` is stored, never the raw key | REQ-a1b2-03 |
| Secrets         | Raw keys provisioned out of band; never logged       | REQ-a1b2-03 |
| Timing          | Hash comparison uses `crypto.timingSafeEqual`        | REQ-a1b2-03 |

## Compliance & privacy

- No PII handled by this surface; API keys are non-personal service credentials.

## Threats & mitigations

| Threat | Surface | Mitigation | Status |
|--------|---------|------------|--------|
| Stolen DB → key recovery | `DM-api-key` | only hashes stored | done (REQ-a1b2-03) |
| Timing side-channel on compare | `API-things` | constant-time compare | done (REQ-a1b2-03) |
| Compromised key in use | `API-things` | `revoked_at` invalidates without deploy | done (REQ-a1b2-02) |
