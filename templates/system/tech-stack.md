# Tech stack

> The explicit, current technology choices — languages, frameworks, runtime, data, hosting, and
> third-party services. Keep it factual and current. The *rationale* for a non-obvious pick belongs in
> a `decisions/ADR-*`, linked from the row. Update this file whenever a dependency is added or swapped.

## Stack

| Layer           | Choice            | Version / notes | Rationale |
|-----------------|-------------------|-----------------|-----------|
| Language(s)     | _e.g. TypeScript_ | _x.y_           | _ADR-…_   |
| Runtime         | _e.g. Node_       | _LTS_           |           |
| Framework       | _e.g. Next.js_    |                 | _ADR-…_   |
| Data store      | _e.g. Postgres_   |                 | _ADR-…_   |
| Hosting / infra | _e.g. Vercel_     |                 |           |
| Auth            | _e.g. OAuth/OIDC_ |                 | `security.md` |
| Key libraries   | _…_               |                 |           |
| Build / test    | _…_               |                 |           |

## Third-party services

| Service | Purpose | Data shared | Notes |
|---------|---------|-------------|-------|
| _name_  | _why_   | _what leaves the system_ | _SLA / fallback_ |

## Constraints

- _Version floors/ceilings, license limits, must-not-use, platform or runtime constraints._
