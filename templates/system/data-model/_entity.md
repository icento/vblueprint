---
id: DM-<entity>
entity: <Entity>
domain: <domain>
status: proposed   # proposed | stable | deprecated
refs: []           # spec / ADR ids this entity serves, e.g. [REQ-k3f9-02, ADR-7p2m]
---

# <Entity>

_One sentence: what this entity represents and why it exists._

## Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id    | _type_ | yes    | identifier |

## Relationships

- _e.g. belongs to `DM-user`; has many `DM-invoice-line`._

## Invariants

- _Rules that must always hold (uniqueness, ranges, state transitions)._

```mermaid
erDiagram
  %% Local view of this entity and its immediate relations.
```
