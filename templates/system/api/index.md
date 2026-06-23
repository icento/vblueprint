# API surface

> First-class contract for every interface this system exposes (HTTP, RPC, GraphQL, events, CLI). One
> file per surface/resource (`API-<name>`) so it grows without becoming a monolith. This index holds
> the endpoint catalog; the request/response detail lives in the per-surface files.

## Conventions

_Base URL, versioning, content type, pagination, the shared error envelope, and the default auth
scheme (link `../security.md`). State them once here; per-endpoint files note only deviations._

## Endpoints

| ID            | Method & path     | Surface | Auth   | Status   | File |
|---------------|-------------------|---------|--------|----------|------|
| _API-example_ | _GET /v1/example_ | _core_  | _none_ | proposed | [example.md](./example.md) |

_When surfaces exceed ~20–30, group by domain (e.g. `billing/invoices.md`). References point at the
`API-<name>` ID, not the path, so the move is non-breaking._
