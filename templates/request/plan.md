---
id: REQ-<token>
artifact: plan
status: planned
updated: <iso>
---

# Plan — <title>

## Approach

_The simplest implementation strategy that satisfies the spec. Note anything deferred._

## Steps

_Each step is small and independently checkable. The file ↔ spec-id map is mandatory._

| # | Step | Target files | Satisfies |
|---|------|--------------|-----------|
| 1 | _what_ | `path/to/file` | REQ-<token>-01 |
| 2 | _what_ | `path/to/file` | REQ-<token>-02 |

## Data / interface changes

_Concrete shapes, signatures, migrations — referencing `DM-*`._

## Test strategy

_What proves each spec item works._

## Risks & rollback

_What could break and how to back out._

## Coverage check

_Every spec item appears in a step; every step traces to a spec item. List gaps (should be none)._
