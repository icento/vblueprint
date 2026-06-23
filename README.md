# vblueprint

A spec-driven, design-first workflow for Claude Code. Turn a request into a clarified spec → system
design → implementation plan → verified plan → polished implementation → QA'd result — every step
persisted as **git-tracked docs that are the source of truth** the code must follow.

> Most agent failures are specification failures, not coding failures. vblueprint forces clarify →
> design → plan → verify *before* code, and keeps the artifacts as durable documents.

See [`DESIGN.md`](./DESIGN.md) for the full rationale and architecture.

## Install

From the published marketplace, inside any Claude Code session:

```bash
/plugin marketplace add icento/vblueprint
/plugin install vblueprint@vblueprint
```

`vblueprint@vblueprint` is `<plugin>@<marketplace>`. The bundled hooks (`SessionStart` reminder,
`PostToolUse` drift check) load automatically on install.

For local development against a clone:

```bash
claude --plugin-dir /path/to/vblueprint
```

Then, inside the target repo's Claude Code session:

```bash
/vblueprint:vblueprint-init                # scaffold docs/ (system/ + requests/ + .state.json)
/vblueprint:vblueprint-adopt               # (existing repo) backfill docs/system/ from current code
/vblueprint:vblueprint-run <description>   # intake → triage → drive the whole lane to verified
```

`vblueprint-run` orchestrates the lane for you; you can also drive each stage by hand:

## The flow

| Stage | Skill | Output |
|-------|-------|--------|
| Intake + triage | `/vblueprint:vblueprint-new` | request folder, lane, `REQ-<token>` |
| Clarify → spec | `/vblueprint:vblueprint-clarify` | `spec.md` |
| Design | `/vblueprint:vblueprint-design` | `design.md` + updates to `system/` |
| Plan | `/vblueprint:vblueprint-plan` | `plan.md` (file ↔ spec-ID map) |
| Review plan | `/vblueprint:vblueprint-review` | `review.md` (alignment verdict) |
| Implement | `/vblueprint:vblueprint-implement` | working code + traceable commits |
| QA | `/vblueprint:vblueprint-qa` | `qa.md` (bugs found/fixed, drift check) |

Utilities: `/vblueprint:vblueprint-run` (orchestrate a lane), `/vblueprint:vblueprint-verify` (traceability check),
`/vblueprint:vblueprint-status` (in-flight requests), `/vblueprint:vblueprint-request` (re-triage / cancel /
supersede), `/vblueprint:vblueprint-adopt` (onboard an existing repo), `/vblueprint:vblueprint-view` (Fumadocs viewer).

Ceremony scales by lane: **trivial** skips to implement+light QA, **feature** runs spec→plan→
implement→QA, **system** runs the full pipeline including design and plan review.

## Engine & enforcement

A dependency-free Node helper (`bin/vblueprint.mjs`) owns the mechanical work so it's reliable, not
improvised: collision-free ID minting, atomic+validated `docs/.state.json` writes, the `verify`
traceability check, and the drift detector behind the `PostToolUse` hook. Run `bash
scripts/selfcheck.sh` to exercise the whole engine against a throwaway fixture repo. `node` is a soft
dependency — skills fall back to manual steps without it.

## Source of truth

Everything lives in `docs/` in the target repo — plain Markdown, git-tracked, diffable in PRs. IDs
are coordination-free (no central counter), so parallel-branch contributors never collide. The code
follows the docs; `vblueprint-verify` and the drift hook check that it hasn't drifted.

`docs/system/` is a comprehensive blueprint — it carries every core component a blueprint should:

| Blueprint component | Artifact |
|---------------------|----------|
| System architecture | `system/architecture.md` |
| Data models (ERD)   | `system/data-model/` (`DM-<entity>`) |
| API specifications  | `system/api/` (`API-<name>`) |
| Component interactions | `system/interactions/` (`SEQ-<name>`, sequence diagrams) |
| UI/UX               | `system/wireframes/` (`WF-<name>`) |
| Tech stack          | `system/tech-stack.md` |
| Security & compliance | `system/security.md` |
| Key decisions       | `system/decisions/` (`ADR-<token>`) |

The design stage produces only the dimensions a change touches; QA checks the implementation back
against the ones it does.

## Status

v0.2 — polished. All 14 skills, 3 subagents, the deterministic engine, both hooks, the Fumadocs
viewer template, a worked `examples/` request, and distribution files are in place and self-verified.
See `CHANGELOG.md`.
