# Data model

> Overview only. Each entity lives in its own file (`DM-<entity>`) in this folder so the model grows
> without becoming one monolith. This index holds the cross-entity ER diagram and a link table.

## Entity relationships

```mermaid
erDiagram
  %% Add entities and relationships as they're designed.
  %% USER ||--o{ INVOICE : has
```

## Entities

| ID            | Entity   | Domain  | Status   | File |
|---------------|----------|---------|----------|------|
| _DM-example_  | _Example_| _core_  | proposed | [example.md](./example.md) |

_When entities exceed ~20–30, group into domain subfolders (e.g. `billing/invoice.md`). The `domain`
frontmatter field makes that move non-breaking, since references point at the ID, not the path._
