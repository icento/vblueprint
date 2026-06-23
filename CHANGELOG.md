# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

v0.2 polish (in progress).

### Changed

- Renamed the plugin from `vtools` to `vblueprint` (manifest, marketplace, engine `bin/vblueprint.mjs`, env var `VBLUEPRINT_DOCS_DIR`, all skills `vblueprint-*`, agents, hooks, templates, examples, and docs).

### Added

- Node engine helper `bin/vblueprint.mjs` for deterministic ID allocation, state transitions, verification, and drift detection.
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
