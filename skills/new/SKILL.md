---
name: vblueprint-new
description: Intake a new request, triage it to a lane (trivial/feature/system), create its docs/requests/<slug>-<token>/ folder, and register it in .state.json. Start here for any new piece of work.
---

# vblueprint: new

Intake a request, **triage** it, and register it. Argument (if any): a short description of the
request — `$ARGUMENTS`.

## Steps

1. **Confirm init.** If `docs/.state.json` is missing, tell the user to run `/vblueprint:vblueprint-init` and
   stop.

2. **Capture the request.** If `$ARGUMENTS` is empty, ask the user for a one-paragraph description of
   what they want. Do not over-interrogate here — deep clarification is the `clarify` stage.

3. **Triage to a lane** — pick the lightest lane that fits, and state your reasoning in one line:
   - **trivial** — typo, rename, copy change, small localized bugfix. No new behavior, no schema or
     interface change.
   - **feature** — a scoped feature or change with clear boundaries; design folds into the spec.
   - **system** — new subsystem, data-model/schema change, cross-cutting or architecturally
     significant work, or anything touching `system/` decisions.
   When unsure between two lanes, pick the heavier one and say why; the user can downgrade later with
   `/vblueprint:vblueprint-request retriage`.

4. **Mint the ID with the engine** (collision-free, no counter — it globs existing requests/state and
   picks an unused token):
   ```
   node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" new-id --kind req --base "<request title>"
   ```
   It returns `{ id: "REQ-<token>", slug, folder }`. (Fallback without node: derive a kebab `slug`,
   pick a random 4-char base36 token, and glob `docs/requests/` to confirm it's unused.)

5. **Create the request folder** at the returned `folder`, with a `spec.md` seeded from
   `${CLAUDE_PLUGIN_ROOT}/templates/request/spec.md`, filling the frontmatter: `id`, `slug`, `title`,
   `lane`, `status: draft`, `created`/`updated` (the engine register step will also stamp these),
   `author` (git user).

6. **Register in `.state.json` with the engine** (validates and writes atomically; adds only this key,
   never a counter, so parallel branches merge clean):
   ```
   node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" register --id REQ-<token> --slug "<slug>" \
     --title "<title>" --lane <lane> --author "<git user>"
   ```

7. **Hand off** based on lane (or just run `/vblueprint:vblueprint-run REQ-<token>` to drive the whole lane):
   - trivial → `/vblueprint:vblueprint-implement REQ-<token>`.
   - feature/system → `/vblueprint:vblueprint-clarify REQ-<token>`.

## Rules

- One request = one ID = one folder. Don't bundle unrelated asks; open separate requests.
- Let the engine own `.state.json` — additive, token-keyed, conflict-free. Never hand-add a counter.
