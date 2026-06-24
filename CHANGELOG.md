# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

v0.2 polish (in progress).

### Changed

- Renamed the plugin from `vtools` to `vblueprint` (manifest, marketplace, engine `bin/vblueprint.mjs`, env var `VBLUEPRINT_DOCS_DIR`, all skills `vblueprint-*`, agents, hooks, templates, examples, and docs).

### Added

- **Verdict-gated state transitions** in the engine: `set --status implemented` (system lane) is rejected unless `review.md` records verdict `PASS`, and `--status verified` is rejected unless `qa.md` records `VERIFIED` *and* `verify` is clean. `set --override "<reason>"` records a deliberate, logged bypass instead of a silent one — the review/QA gates are now enforced by the engine, not just convention.
- Node engine helper `bin/vblueprint.mjs` for deterministic ID allocation, state transitions, verification, and drift detection.

### Fixed

- `verify` now accepts **shorthand spec ids** (`-02` / `02`) in a plan's *Satisfies* column, expanding them against the request token instead of misreporting a fully-covered plan as having uncovered spec items.
- `design-architect` now runs a **self-consistency pass** (entity↔ADR, ADR-internal, API/WF↔DM, design↔spec) before returning, to stop contradictory docs from reaching implementation.
- `plan-reviewer` verdict is now decided by **severity, not finding count** (REVISE on ≥1 high; clean PASS is acceptable), reducing pressure to manufacture cosmetic findings.
- `init` skill doc now lists everything the engine actually scaffolds (`tech-stack.md`, `security.md`, `api/`, `interactions/`), removing skill↔engine drift.
- Comprehensive blueprint coverage in `docs/system/`: first-class **API specifications** (`api/`, `API-<name>`), **component interactions** as sequence diagrams (`interactions/`, `SEQ-<name>`), **tech stack** (`tech-stack.md`), and **security & compliance** (`security.md`) — wired through the design stage, `design-architect`, `adopt`, and QA conformance checks.
- Wired `PostToolUse` drift hook.
- `/vblueprint:vblueprint-verify` skill for traceability checks.
- `/vblueprint:vblueprint-run` orchestrator skill.
- `/vblueprint:vblueprint-adopt` skill to reverse-onboard existing repos.
- `/vblueprint:vblueprint-request` lifecycle skill (cancel, supersede, re-triage).
- Real Fumadocs viewer template.
- Self-check fixture script.
- `LICENSE`, `CHANGELOG.md`, and `marketplace.json`.

## [0.1.0] - 2026-06-23

Initial v0 scaffold.

### Added

- Spec-driven, design-first workflow plugin.
- 10 stage skills: init, new, clarify, design, plan, review, implement, qa, status, view.
- 3 adversarial subagents: design-architect, plan-reviewer, qa-auditor.
- Plain-Markdown source of truth in `docs/`.
- Coordination-free IDs.
- Triage lanes.
- `SessionStart` reminder hook.
- Init templates.

[Unreleased]: https://github.com/icento/vblueprint/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/icento/vblueprint/releases/tag/v0.1.0
