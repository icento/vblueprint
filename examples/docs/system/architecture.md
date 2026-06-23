# Architecture

> Durable, cross-cutting system architecture. The source of truth implementation follows.

## Overview

A small HTTP API service. Public endpoints are served by the API layer, which authenticates requests
before they reach the route handlers.

```mermaid
flowchart TD
  client[Client] -->|x-api-key| auth[Auth middleware]
  auth -->|valid| routes[Route handlers]
  auth -->|invalid| reject[401]
  routes --> store[(Data store)]
```

## Components

| Component | Responsibility | Notes |
|-----------|----------------|-------|
| Auth middleware | Validate `x-api-key` on protected routes | added by REQ-a1b2 |
| Route handlers | Business logic | unchanged |
| Data store | Persistence | holds `DM-api-key` |

## Cross-cutting concerns

- **Authentication** — API key check in middleware; see `security.md`, `api/things.md` (`API-things`),
  and `data-model/api-key.md` (`DM-api-key`).
- **Exposed surface** — catalogued in `api/` (`API-things` protected, `API-health` public).
