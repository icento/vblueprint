# Worked example

A complete **feature-lane** request as vblueprint produces it, so you can see the artifacts and how they
trace before running it on your own repo. It mirrors what would live in a target repo's `docs/`:

```
examples/docs/
├── .state.json                              # the request, status: verified
├── system/
│   ├── architecture.md
│   └── data-model/
│       ├── index.md
│       └── api-key.md                       # DM-api-key (promoted during the request)
└── requests/
    └── add-api-key-auth-a1b2/
        ├── spec.md                          # 3 spec items (REQ-a1b2-01..03)
        ├── plan.md                          # file ↔ spec-id map
        └── qa.md                            # per-item evidence + drift report
```

Trace it end to end: each `REQ-a1b2-NN` spec item in `spec.md` appears in a `plan.md` step (with its
target files), `api-key.md` (`DM-api-key`) is referenced by the spec and plan, and `qa.md` shows each
item passing with evidence. Running `node ../../bin/vblueprint.mjs verify --id REQ-a1b2` against this tree
(with `CLAUDE_PROJECT_DIR` pointed at `examples/`) reports `ok` for coverage and orphans.

A feature-lane request skips the standalone `design.md`/`review.md` stages — design folds into the
spec. A system-lane request would add those plus more `system/` artifacts (ADRs, wireframes).
