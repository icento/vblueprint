---
id: REQ-<token>
artifact: design
status: designed
updated: <iso>
---

# Design — <title>

> Focused summary. Durable artifacts (entities, APIs, flows, ADRs, wireframes) are **promoted into
> `docs/system/`** and linked from here — this file points at them, it doesn't duplicate them.
> Omit any section the change genuinely doesn't touch (but say so for security — see below).

## Architecture

_Components involved, responsibilities, interactions. Note deviations from `system/architecture.md`._

## Data model changes

- _`DM-<entity>` — new/changed; link to the entity file._

## API changes

- _`API-<name>` — new/changed endpoint(s); link the surface file; note auth and request/response shape._

## Interactions

- _`SEQ-<name>` — link; one line on the runtime flow this adds/changes (omit if structure is trivial)._

## Wireframes

- _`WF-<name>` — link; one line on the screen's purpose._

## Security & privacy impact

- _What this touches in `system/security.md` (new authN/authZ rule, sensitive data, new threat). "None"
  is a valid answer — but state it, don't skip._

## Dependencies / tech-stack changes

- _New library, service, or version change → update `system/tech-stack.md`; link the ADR if it's a real
  decision._

## Decisions

- _`ADR-<token>` — link; one line on what was decided and why._

## Spec traceability

_Map each design element to the spec id(s) it serves. If design revealed a spec gap, note the
amendment made to `spec.md`._
