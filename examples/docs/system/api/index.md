# API surface

> First-class contract for every interface this system exposes. One file per surface/resource
> (`API-<name>`). This index holds the endpoint catalog.

## Conventions

- Base path `/` · JSON responses · error envelope `{ "error": "<message>" }`.
- Auth: protected surfaces require the `x-api-key` header — see `../security.md`. `/health` is public.

## Endpoints

| ID           | Method & path     | Surface | Auth    | Status | File |
|--------------|-------------------|---------|---------|--------|------|
| `API-things` | `GET /api/things` | things  | api-key | stable | [things.md](./things.md) |
| `API-things` | `POST /api/things`| things  | api-key | stable | [things.md](./things.md) |
| `API-health` | `GET /health`     | health  | none    | stable | [health.md](./health.md) |
