# Security & compliance

> The system's security posture as source of truth: how identity, access, data protection, and
> compliance are handled. Point decisions live in `decisions/ADR-*`; this file is the standing model
> implementation must satisfy, and that review and QA check code against.

## Authentication

_How identity is established (sessions, API keys, OAuth/OIDC, mTLS). Link the `api/API-*` surfaces it
guards and the relevant `decisions/ADR-*`._

## Authorization

_The access model — roles / scopes / ownership — and where it is enforced. Map sensitive
`API-*` / `DM-*` to the rule that guards them._

## Data protection

| Concern         | Approach                          | Notes |
|-----------------|-----------------------------------|-------|
| In transit      | _e.g. TLS 1.2+_                   |       |
| At rest         | _e.g. AES-256 / provider-managed_ |       |
| Secrets         | _where keys/tokens live_          | never in code or logs |
| PII / sensitive | _which `DM-*` fields are sensitive_ | minimize, mask in logs |

## Compliance & privacy

- _Regimes that apply (GDPR, SOC 2, HIPAA, PCI-DSS …) and what each requires of this system._
- _Data retention / deletion, consent, audit logging, residency._

## Threats & mitigations

| Threat | Surface | Mitigation | Status |
|--------|---------|------------|--------|
| _e.g. credential stuffing_ | _API-auth_ | _rate limit + lockout_ | planned |
