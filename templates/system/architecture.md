# Architecture

> Durable, cross-cutting system architecture. The source of truth implementation follows.
> Keep this focused; when it gets heavy, split into an `architecture/` folder (one subsystem per file).

## Overview

_High-level description of the system: what it is, its major components, and how they fit together._

```mermaid
flowchart TD
  %% Replace with the real component graph as the system takes shape.
  client[Client] --> api[API]
  api --> db[(Data store)]
```

## Components

| Component | Responsibility | Notes |
|-----------|----------------|-------|
| _name_    | _what it owns_ | _link to ADRs / entities_ |

## Cross-cutting concerns

_Auth, error handling, logging, configuration, etc. — link to the relevant `decisions/ADR-*` files._
