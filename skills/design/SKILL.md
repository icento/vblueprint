---
name: vblueprint-design
description: Stage 3 (system lane) — turn the spec into system design decisions: architecture, data model, wireframes. Delegates to the vblueprint-design-architect subagent and promotes durable decisions into docs/system/.
---

# vblueprint: design

Turn a clarified spec into concrete **system design**. Argument: `REQ-<token>` — `$ARGUMENTS`.
This stage is mainly for the **system** lane; feature-lane requests usually fold design into the spec
and skip straight to `plan`.

## Steps

1. **Load context.** Read `docs/.state.json`, the request's `spec.md`, and the current `system/` tree
   (`architecture.md`, `data-model/`, `api/`, `interactions/`, `decisions/`, `wireframes/`,
   `tech-stack.md`, `security.md`). Design is a **delta** to the existing system, not a greenfield essay.

2. **Delegate the heavy design to the `vblueprint-design-architect` subagent** (independent perspective). Give it
   the spec, the relevant `system/` excerpts, and ask it to produce, for the request's `design.md`.
   Cover each blueprint dimension the change touches (skip the ones it genuinely doesn't — but state
   "no security impact" explicitly rather than omitting it silently):
   - **Architecture** — components/modules involved, responsibilities, interactions; note deviations
     from `system/architecture.md`.
   - **Data model deltas** — new/changed entities. Each entity is one file `DM-<entity>` in
     `data-model/`; the `index.md` ER diagram and link table get updated, never bloated.
   - **API surface** — new/changed endpoints as `API-<name>` files in `api/` (method, path, auth,
     request/response shape referencing `DM-*`, errors). Update the `api/index.md` catalog.
   - **Interactions** — for any non-trivial multi-component flow, a sequence diagram `SEQ-<name>` in
     `interactions/` (who calls whom, ordering, failure paths). Simple CRUD doesn't need one.
   - **Wireframes** (if there's UI) — one screen per file `WF-<name>` in `wireframes/`: ASCII layout +
     a **Components** list (each component bound to a `DM-<entity>` field and traced to a spec id) +
     a mermaid flow. The Components list is the machine-checkable contract QA verifies against.
   - **Security & privacy** — if the change touches identity, access, sensitive data, or compliance,
     update `system/security.md` (authN/authZ rule, data protection, threat). Default answer "none"
     must be stated, not assumed.
   - **Tech-stack / dependencies** — any new library, service, or version change updates
     `system/tech-stack.md`; record a real choice as an ADR.
   - **Decisions** — for each significant choice, an ADR `ADR-<token>` in `decisions/` (context →
     options → decision → consequences). Reference relevant spec ids.

3. **Promote durable decisions into `system/`** (the feedback-up path): write the new/updated
   `DM-*`, `API-*`, `SEQ-*`, `WF-*`, `ADR-*` files (and `tech-stack.md` / `security.md` edits) into
   `docs/system/`, and link them from the request's `design.md`. `design.md` itself stays a focused
   summary that points at the promoted artifacts.

4. **Trace.** Every design element references the spec id(s) it serves. If design reveals the spec is
   wrong or incomplete, **go back and amend `spec.md`** — don't silently diverge.

5. **Update state.** Set `status: designed` in the artifact frontmatter, then
   `node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" set --id REQ-<token> --status designed --stage designed`. Hand off
   to `/vblueprint:vblueprint-plan REQ-<token>`.

## Rules

- Reuse and extend `system/` before inventing; flag and justify any departure from existing decisions.
- IDs are coordination-free: `DM-<entity>` / `API-<name>` / `SEQ-<name>` / `WF-<name>` are name-derived;
  `ADR-<token>` is a random token (no counter). `tech-stack.md` and `security.md` are singletons.
- Wireframe and sequence formats are structured-markdown/mermaid contracts, not pictures. No SVG/images
  as source of truth.
