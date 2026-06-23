---
id: API-health
surface: health
protocol: http
status: stable
auth: none
data: []
refs: []
---

# health

Unauthenticated liveness probe — deliberately outside the auth boundary so monitors can reach it.

## `GET /health`

- **Purpose** — report the service is up.
- **Auth** — none (public).
- **Response**

  | Status | Meaning | Body |
  |--------|---------|------|
  | 200 | ok | `{ "ok": true }` |

## Errors & edge cases

- No auth, no inputs. Implemented by `src/routes/index.js`.
