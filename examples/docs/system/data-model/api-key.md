---
id: DM-api-key
entity: ApiKey
domain: auth
status: stable
refs: [REQ-a1b2-01, REQ-a1b2-02]
---

# ApiKey

Represents a credential a client presents (via the `x-api-key` header) to call protected endpoints.

## Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | string | yes | identifier |
| hash | string | yes | SHA-256 of the key; the raw key is never stored |
| label | string | yes | human label for the key |
| created_at | datetime | yes | issue time |
| revoked_at | datetime | no | set when revoked; null = active |

## Relationships

- Standalone (no owning entity in this example).

## Invariants

- `hash` is unique.
- A key with a non-null `revoked_at` must never authenticate (REQ-a1b2-02).

```mermaid
erDiagram
  API_KEY {
    string id PK
    string hash UK
    string label
    datetime created_at
    datetime revoked_at
  }
```
