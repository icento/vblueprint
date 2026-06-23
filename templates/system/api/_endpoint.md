---
id: API-<name>
surface: <resource or service name>
protocol: http        # http | rpc | graphql | event | cli
status: proposed      # proposed | stable | deprecated
auth: <none|api-key|oauth|session|mtls>   # default for this surface; link security.md
data: []              # DM-<entity> ids this surface reads/writes
refs: []              # spec / ADR ids this surface serves, e.g. [REQ-k3f9-02, ADR-7p2m]
---

# <Surface>

_One sentence: what this surface is for and who calls it._

## `<METHOD> <path>`

- **Purpose** — what it does. (REQ-<token>-NN)
- **Auth** — required scope/role, or `none`; link `../security.md`.
- **Request**

  | Param / field | In | Type | Required | Notes |
  |---------------|----|------|----------|-------|
  | _name_ | path\|query\|header\|body | _type_ | yes | _rule / validation_ |

- **Response**

  | Status | Meaning | Body |
  |--------|---------|------|
  | 200 | ok | `DM-<entity>` shape |
  | 4xx | _why_ | error envelope |

- **Errors & edge cases** — validation failures, rate limits, idempotency, pagination.

_Repeat the `<METHOD> <path>` block per endpoint on this surface._
