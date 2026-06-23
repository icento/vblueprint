---
name: vblueprint-view
description: Spin up an optional Fumadocs viewer over docs/ to browse the spec/design/requests as a rendered site. The viewer is a disposable renderer — never the source of truth.
---

# vblueprint: view

Render the `docs/` source-of-truth tree as a browsable Fumadocs site for humans. The viewer is
**optional and disposable** — it reads the canonical Markdown in place; it never owns it.

## Steps

1. Confirm `docs/.state.json` exists (repo is initialized). If not, tell the user to run
   `/vblueprint:vblueprint-init`.

2. If `docs/.viewer/` already exists, skip to step 4.

3. **Install the viewer template** (the plugin ships a ready Fumadocs app):
   - Copy `${CLAUDE_PLUGIN_ROOT}/viewer-template/` to `docs/.viewer/`.
   - Its content source is preconfigured to read the sibling `../system` and `../requests` folders in
     place (no copying of canonical files).
   - Ensure `docs/.viewer/` is in the repo's `.gitignore` (add it if missing).

4. **Run it:**
   ```
   cd docs/.viewer && npm install && npm run dev
   ```
   Give the user the local URL. Mention `npm install` is only needed the first time.

## Rules

- Never move or transform canonical files to make the viewer work — it points at `docs/system` and
  `docs/requests` in place.
- The viewer is read-only over the truth. Edits happen to `docs/` via the workflow skills, not here.
- Keep the viewer out of git: it's a local convenience, regenerable any time by re-copying the
  template.
