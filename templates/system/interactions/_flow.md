---
id: SEQ-<name>
flow: <operation name>
status: proposed     # proposed | stable | deprecated
actors: []           # components/services involved, e.g. [Client, API, DB]
refs: []             # spec / API / ADR ids this flow serves, e.g. [REQ-k3f9-02, API-things]
---

# <operation name>

_One sentence: the operation this traces and when it runs._

## Sequence

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant API
  participant DB as Data store
  User->>API: request (API-<name>)
  API->>DB: read / write (DM-<entity>)
  DB-->>API: result
  API-->>User: response
```

## Notes

- _Failure paths, retries, timeouts, idempotency, transaction boundaries — the parts a happy-path
  diagram hides._
