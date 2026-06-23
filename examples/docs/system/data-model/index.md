# Data model

> Overview only. Each entity lives in its own file (`DM-<entity>`) in this folder.

## Entity relationships

```mermaid
erDiagram
  API_KEY {
    string id
    string hash
    string label
    datetime created_at
    datetime revoked_at
  }
```

## Entities

| ID           | Entity   | Domain | Status   | File |
|--------------|----------|--------|----------|------|
| `DM-api-key` | API key  | auth   | stable   | [api-key.md](./api-key.md) |
