---
name: vblueprint-adopt
description: Reverse-onboard an existing codebase into vblueprint — explore the repo and backfill docs/system/ (architecture, data model, key decisions) so the source of truth reflects what already exists before new requests build on it.
---

# vblueprint: adopt

Bootstrap the source of truth for a repo that **already has code**. Instead of starting from a blank
`system/`, reconstruct it from what's there, so future requests extend an accurate baseline rather
than drifting from an empty one. Argument (optional): a subsystem/path to focus on — `$ARGUMENTS`.

## Steps

1. **Ensure init.** If `docs/.state.json` is missing, run `vblueprint-init` first.

2. **Map the codebase.** Explore the repo to understand its real structure — entry points, modules,
   data/persistence, external integrations, build/runtime. For a large repo, dispatch parallel
   read-only explorer agents by area (e.g. one per top-level package/subsystem) and consolidate. Focus
   on `$ARGUMENTS` if provided.

3. **Backfill `docs/system/` as deltas from reality:**
   - **architecture.md** — the actual components and how they interact (a mermaid graph of the real
     system, not an aspirational one). Note where the code is messy or surprising.
   - **data-model/** — one `DM-<entity>` file per real entity/table/aggregate found (models,
     schemas, migrations), plus the `index.md` ER overview. Use the `_entity.md` template.
   - **api/** — enumerate the real exposed surface (route handlers, controllers, RPC/GraphQL schemas,
     event topics, CLI). One `API-<name>` file per surface with the actual endpoints; fill `api/index.md`.
   - **tech-stack.md** — read manifests (`package.json`, `pyproject.toml`, `go.mod`, Dockerfiles, IaC)
     and record the real languages, frameworks, datastore, hosting, and third-party services.
   - **security.md** — document the *current* auth scheme, where access is enforced, how secrets are
     handled, and any obvious gaps. Be honest about what's missing — that's a candidate request.
   - **interactions/** — only for genuinely non-trivial existing flows worth pinning (`SEQ-<name>`).
   - **decisions/** — capture significant *existing* choices as ADRs (`ADR-<token>` via
     `node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" new-id --kind adr`), marked `status: accepted`, so the
     rationale (even if reconstructed) is recorded. Use the `_adr.md` template.
   - **wireframes/** — only if there's existing UI worth capturing; one `WF-<name>` per key screen.

4. **Mark provenance.** In each backfilled file, note it was reconstructed by `adopt` (so readers know
   it describes current reality, which may include warts, not a vetted design).

5. **Report** what was documented and, importantly, **what's uncertain or looked wrong** — adoption
   often surfaces undocumented assumptions and tech debt. List those as candidate requests.

## Rules

- Describe **what is**, not what should be. Adoption captures the current system honestly; fixing it
  is a separate request through the normal lanes.
- Don't boil the ocean. Cover the architecture and the entities that matter; flag the rest as TODO
  rather than fabricating detail.
- Reuse the engine for ids and the templates for file shapes — keep adopted docs identical in form to
  workflow-authored ones.
