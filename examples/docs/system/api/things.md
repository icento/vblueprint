---
id: API-things
surface: things
protocol: http
status: stable
auth: api-key
data: []
refs: [REQ-a1b2-01]
---

# things

The protected resource the API key guards. Both endpoints require a valid `x-api-key` (REQ-a1b2-01).

## `GET /api/things`

- **Purpose** — list things. (REQ-a1b2-01)
- **Auth** — `x-api-key` required; rejected with `401` if missing/invalid/revoked (`API-auth` rules).
- **Request** — no parameters.
- **Response**

  | Status | Meaning | Body |
  |--------|---------|------|
  | 200 | ok | `{ "things": [] }` |
  | 401 | missing/invalid key | `{ "error": "missing api key" \| "invalid api key" }` |

## `POST /api/things`

- **Purpose** — create a thing. (REQ-a1b2-01)
- **Auth** — `x-api-key` required.
- **Response**

  | Status | Meaning | Body |
  |--------|---------|------|
  | 201 | created | `{ "id": "new" }` |
  | 401 | missing/invalid key | error envelope |

## Errors & edge cases

- Auth runs before the handler, so an unauthenticated request never reaches business logic.
- Implemented by `src/middleware/auth.js` + `src/routes/index.js`.
