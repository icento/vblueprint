# Requests

Each change is one request in its own folder: `docs/requests/<slug>-<token>/`.

- The canonical id is `REQ-<token>` (random 4-char token, no central counter — parallel branches
  never collide). The folder carries a human `slug`; references use the token.
- Artifacts accumulate by stage: `spec.md` → `design.md` → `plan.md` → `review.md` → `qa.md`
  (which ones depend on the lane).
- `docs/.state.json` registers every request by its `REQ-<token>` key.

Open a request with `/vblueprint:vblueprint-new`. See all in-flight work with `/vblueprint:vblueprint-status`.
