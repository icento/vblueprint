# Wireframes

One screen or flow per file: `WF-<name>.md`. Use `_wireframe.md` as the template.

Format = structured Markdown, not a picture:
- an **ASCII layout** sketch for human orientation,
- a **Components** list — the machine-checkable contract: each component bound to a `DM-<entity>`
  field and traced to a spec id (QA verifies code against this list),
- a **mermaid flow** for screen-to-screen navigation.

No SVG/images as source of truth — they can't be diffed or checked against code.
