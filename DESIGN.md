# vblueprint — Design (consolidated)

vblueprint is a Claude Code plugin that runs software work as a **spec-driven, design-first
workflow**. Every request flows through stages; each stage emits a durable artifact written to a
git-tracked `docs/` tree. Those docs are the **source of truth**: implementation follows them and
must not drift. The thesis: *most agent failures are specification failures, not coding failures* —
so we force clarify → design → plan → verify before code, and persist the result as reviewable
documents instead of ephemeral chat.

## Core principles

1. **Plain files are canonical.** The source of truth is plain Markdown in `docs/` (git-tracked,
   diffable, shows up in PR review). The Fumadocs viewer is an optional, on-demand renderer over
   those files — never the canonical store. Works in any repo, no framework lock-in.
2. **AI-first, human-viewable.** Semantic payload lives in frontmatter + plain prose/lists so agents
   can author, edit, and diff it reliably. Rich components are reserved for the optional viewer.
3. **Source of truth is enforced, not declared.** Stable IDs + traceability make "did the code follow
   the spec?" *checkable* (QA + drift hook), not aspirational.
4. **The pipeline is a loop, not a waterfall.** Implementation discoveries flow back up: stages 6–7
   can amend stages 2–3, and a request's design decisions are promoted into `system/`. One-way
   pipelines rot the truth.
5. **Ceremony scales to change size.** A triage front door routes trivial / feature / system changes
   down different-depth paths, so people don't bypass the workflow (bypass → stale docs → worse than
   no docs).
6. **Coordination-free IDs.** No central counter anywhere. Multi-contributor branches merge clean.

## Canonical store layout (`docs/`)

```
docs/
├── system/                     # durable, cross-cutting source of truth
│   ├── architecture.md         # may split into architecture/ (per-subsystem) when heavy
│   ├── tech-stack.md           # explicit languages/frameworks/hosting/3rd-party (singleton)
│   ├── security.md             # authN/authZ, data protection, compliance, threats (singleton)
│   ├── data-model/             # folder — grows per entity, never one monolith
│   │   ├── index.md            # overview + cross-entity ER diagram, link table only
│   │   └── <entity>.md         # one entity/aggregate per file (DM-<entity>)
│   ├── api/                    # exposed surface, one file per resource (API-<name>)
│   ├── interactions/           # runtime sequence diagrams, one per flow (SEQ-<name>)
│   ├── decisions/              # ADRs, one per file (ADR-<token>)
│   └── wireframes/             # one screen/flow per file (WF-<name>)
├── requests/                   # per-change lifecycle units
│   └── <slug>-<token>/         # e.g. add-billing-k3f9
│       ├── spec.md             # stage 2
│       ├── design.md           # stage 3 (deltas to system/)
│       ├── plan.md             # stage 4
│       ├── review.md           # stage 5
│       └── qa.md               # stage 7
└── .state.json                 # workflow engine state (git-tracked, viewer ignores it)
```

`system/` is the long-lived truth; `requests/` are the change units that mutate it. Anything that
grows unboundedly is a **folder of small files**, not one growing file.

## IDs (coordination-free, no counter)

| ID type    | Format                         | Why it's collision-safe                   |
|------------|--------------------------------|-------------------------------------------|
| Request    | `REQ-k3f9` (folder `slug-k3f9`)| 4-char base36 token, no counter           |
| ADR        | `ADR-7p2m`                     | token, no counter                         |
| Entity     | `DM-invoice`                   | name-derived, naturally unique            |
| API surface| `API-invoices`                 | name-derived                              |
| Interaction| `SEQ-checkout`                 | name-derived                              |
| Spec item  | `REQ-k3f9-02`                  | request-scoped, single author at creation |
| Wireframe  | `WF-login`                     | name-derived                              |

- The **canonical handle is the token-bearing ID** (`REQ-k3f9`); all cross-references use it. The
  folder carries a human slug. Renaming the slug never breaks references.
- Token generation: derive slug from title, generate a 4-char base36 token, glob the target dir once
  to confirm uniqueness, regenerate on the (rare) hit. **Never store a `nextId`.**
- `.state.json` is keyed by token → two contributors creating requests on parallel branches add
  different keys and merge with no conflict.

## Triage lanes

Stages: 1 intake · 2 clarify/spec · 3 design · 4 plan · 5 review · 6 implement · 7 QA.

| Lane     | Path                              | Use for                                          |
|----------|-----------------------------------|--------------------------------------------------|
| trivial  | 6 + light 7 (one-line note)       | typo, rename, small localized bugfix             |
| feature  | 2 → 4 → 6 → 7                     | scoped feature, design folded into the spec      |
| system   | 2 → 3 → 4 → 5 → 6 → 7             | new subsystem, schema change, cross-cutting work |

## Stage ownership

- **clarify (2)** runs on the **main thread** — it's interactive (open questions, push back).
- **design (3)** → `vblueprint-design-architect` subagent.
- **review (5)** → `vblueprint-plan-reviewer` subagent (adversarial: hunt under/over-alignment to spec).
- **QA (7)** → `vblueprint-qa-auditor` subagent (adversarial: hunt bugs + drift from spec/wireframes).
- Independence is the point: the implementer never grades its own homework.

## Traceability & no-drift

- The **plan maps `file ↔ spec ID`**. Commits reference `[REQ-<token>]`.
- **`/vblueprint:vblueprint-verify`** runs the engine's deterministic check: every spec item is covered by a
  plan step, no step is orphaned, and (once implemented) every mapped file exists. This is what makes
  "the code follows the spec" mechanical rather than a matter of opinion.
- **QA checks code against spec IDs and wireframe component lists** — each named component must exist
  and bind to the right data entity.
- **`PostToolUse` drift hook (wired):** advisory, non-blocking warning when a code edit touches a file
  outside every active request's plan map. Silent when there are no in-flight requests and on `docs/`
  edits, so it stays low-noise.

## Engine (`bin/vblueprint.mjs`)

A dependency-free Node script owns the mechanical operations so the workflow never relies on the model
improvising JSON or IDs:

- `new-id` mints a collision-free `REQ-`/`ADR-` token (globs existing ids first; cryptographic
  randomness, no counter).
- `register` / `set` mutate `docs/.state.json` **atomically** (temp-file + rename) and **validate**
  lane/status against the enum — a malformed transition is rejected, not silently written.
- `verify` parses `plan.md`/`spec.md` and reports coverage, orphan steps, and missing files.
- `drift` / `hook-drift` back the PostToolUse hook.
- `validate` checks `.state.json` against `schema/state.schema.json`.
- `init` scaffolds `docs/` from the templates.

Skills call the engine but degrade gracefully to manual steps if `node` is absent. `scripts/selfcheck.sh`
exercises the whole engine against a throwaway fixture repo (the plugin proving its own workflow).

## Frontmatter (status lifecycle)

`draft → clarified → designed → planned → reviewed → implemented → verified`

## Skills

All skills live under the `/vblueprint:` namespace. **Stages:** `vblueprint-init`, `vblueprint-new` (intake +
triage), `vblueprint-clarify`, `vblueprint-design`, `vblueprint-plan`, `vblueprint-review`, `vblueprint-implement`,
`vblueprint-qa`. **Drivers & utilities:** `vblueprint-run` (orchestrate a whole lane), `vblueprint-verify`
(traceability check), `vblueprint-status`, `vblueprint-view`, `vblueprint-adopt` (reverse-onboard an existing
repo), `vblueprint-request` (lifecycle: re-triage / cancel / supersede). Every skill is **resumable**: it
reads `.state.json` first, so the workflow survives session compaction and `/clear`.

## Viewer

A real Fumadocs app template ships at `viewer-template/`. `/vblueprint:vblueprint-view` copies it to
`docs/.viewer/` (gitignored), points its content source at the sibling `../system` and `../requests`
folders in place, renders mermaid, and runs with `npm install && npm run dev`. It's a disposable
renderer over the canonical Markdown — never required to read or run the workflow.

## Scope (v0.2 — polished)

Everything is wired and self-verified:

- Canonical `docs/` structure, 14 skills, 3 adversarial subagents, init + per-stage templates.
- **Deterministic engine** (`bin/vblueprint.mjs`): ids, atomic/validated state, traceability `verify`,
  drift — with `scripts/selfcheck.sh` exercising it end-to-end on a fixture.
- **Hooks:** SessionStart reminder (node, jq fallback) + wired PostToolUse drift advisory.
- **Lifecycle & onboarding:** `vblueprint-run` orchestrator, `vblueprint-request` lifecycle, `vblueprint-adopt`
  reverse-onboarding for existing repos.
- **Fumadocs viewer template**, `examples/` worked request, and distribution files
  (`marketplace.json`, `LICENSE`, `CHANGELOG.md`).

Remaining deliberate choices: skill names keep the `vblueprint-` prefix (explicit request), so invocation
is `/vblueprint:vblueprint-<skill>`; subagents are pinned to `opus`/high effort for quality (tune in the agent
frontmatter if cost matters).
