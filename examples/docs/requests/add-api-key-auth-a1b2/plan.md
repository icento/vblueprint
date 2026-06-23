---
id: REQ-a1b2
artifact: plan
status: verified
updated: 2026-06-23T12:00:00.000Z
---

# Plan — Add API key authentication to the public API

## Approach

Add an auth middleware that hashes the incoming `x-api-key`, looks up a matching non-revoked
`DM-api-key`, and rejects otherwise. Keep it self-contained so unprotected routes are unaffected.

## Steps

| # | Step | Target files | Satisfies |
|---|------|--------------|-----------|
| 1 | Add `ApiKey` lookup by hash (active only) | `src/models/api-key.js` | REQ-a1b2-01, REQ-a1b2-02 |
| 2 | Add auth middleware: hash header, constant-time compare, 401 on miss | `src/middleware/auth.js` | REQ-a1b2-01, REQ-a1b2-03 |
| 3 | Apply middleware to protected routes | `src/routes/index.js` | REQ-a1b2-01 |
| 4 | Tests: valid / missing / revoked key, no raw-key logging | `test/auth.test.js` | REQ-a1b2-01, REQ-a1b2-02, REQ-a1b2-03 |

## Data / interface changes

- Read path on `DM-api-key`: `findActiveByHash(hash)` → returns key or null (excludes `revoked_at`).

## Test strategy

- Unit-test the middleware against valid, missing, and revoked keys; assert 401s and that the raw key
  never appears in logs.

## Risks & rollback

- Risk: comparison timing leak → use `crypto.timingSafeEqual`. Rollback: remove middleware from
  `src/routes/index.js` (routes revert to open).

## Coverage check

- REQ-a1b2-01 → steps 1,2,3,4 · REQ-a1b2-02 → steps 1,4 · REQ-a1b2-03 → steps 2,4. No uncovered
  items; no orphan steps.
