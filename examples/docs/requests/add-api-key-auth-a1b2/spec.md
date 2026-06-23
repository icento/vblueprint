---
id: REQ-a1b2
slug: add-api-key-auth
title: Add API key authentication to the public API
lane: feature
status: verified
created: 2026-06-23T09:00:00.000Z
updated: 2026-06-23T15:30:00.000Z
author: ky
---

# Add API key authentication to the public API

## Problem

The public API is currently unauthenticated — anyone with the URL can call protected endpoints. We
need a simple, revocable credential mechanism before launch.

## Goals

- Require a valid API key on protected routes.
- Allow keys to be revoked without a deploy.

## Non-goals

- User accounts, OAuth, scopes/permissions (a later request if needed).
- A key-management UI — keys are provisioned out of band for now.

## Spec items

- **REQ-a1b2-01** — Requests to protected routes without a valid `x-api-key` header are rejected with
  `401`. A valid, non-revoked key is accepted.
- **REQ-a1b2-02** — A key whose `revoked_at` is set is treated as invalid (returns `401`), with no
  deploy required to take effect.
- **REQ-a1b2-03** — Raw API keys are never stored or logged; only the SHA-256 `hash` is persisted, and
  auth compares hashes in constant time.

## Constraints & assumptions

- Keys are provisioned by an internal script (out of scope here); this request only covers validation.
- Single data store already in place (see `system/architecture.md`).

## Open risks

- Constant-time comparison must use a vetted primitive, not `===` (addressed in QA).
