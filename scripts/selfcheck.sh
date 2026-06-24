#!/usr/bin/env bash
# vblueprint self-check: exercise the engine end-to-end against a throwaway fixture
# repo and assert the artifacts and state transitions are correct. This is the
# plugin proving its own workflow — the thing it demands of every request.
set -euo pipefail

PLUGIN_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENGINE="$PLUGIN_ROOT/bin/vblueprint.mjs"
FIX="$(mktemp -d)"
trap 'rm -rf "$FIX"' EXIT
export CLAUDE_PROJECT_DIR="$FIX"

fail() { echo "FAIL: $1" >&2; exit 1; }
pass() { echo "  ok  $1"; }

command -v node >/dev/null 2>&1 || fail "node is required"

echo "vblueprint self-check (fixture: $FIX)"

# 1. init
node "$ENGINE" init >/dev/null
[ -f "$FIX/docs/.state.json" ]            || fail "init did not create .state.json"
[ -f "$FIX/docs/system/architecture.md" ] || fail "init did not scaffold system/"
[ -f "$FIX/docs/requests/README.md" ]     || fail "init did not scaffold requests/"
[ ! -e "$FIX/docs/system/data-model/_entity.md" ] || fail "init copied an authoring template"
pass "init scaffolds docs/ (and skips _ templates)"

# 2. init is idempotent
node "$ENGINE" init | grep -q '"already": true' || fail "init not idempotent"
pass "init is idempotent"

# 3. mint an id (collision-free)
ID=$(node "$ENGINE" new-id --kind req --base "Add billing" \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).id))')
echo "$ID" | grep -Eq '^REQ-[0-9a-z]{4}$' || fail "new-id produced bad id: $ID"
pass "new-id mints $ID"

# 4. register
node "$ENGINE" register --id "$ID" --slug "add-billing" --title "Add billing" \
  --lane feature --author tester >/dev/null
node "$ENGINE" list --all | grep -q "$ID" || fail "register did not persist"
pass "register persists the request"

# 5. seed spec + plan so verify has something to check
REQDIR="$FIX/docs/requests/add-billing-${ID#REQ-}"
mkdir -p "$REQDIR"
cat > "$REQDIR/spec.md" <<EOF
---
id: $ID
---
- **$ID-01** — first criterion.
- **$ID-02** — second criterion.
EOF
cat > "$REQDIR/plan.md" <<EOF
---
id: $ID
---
| # | Step | Target files | Satisfies |
|---|------|--------------|-----------|
| 1 | do A | \`src/a.js\` | $ID-01 |
| 2 | do B | \`src/b.js\` | $ID-02 |
EOF
node "$ENGINE" set --id "$ID" --status planned --stage planned >/dev/null

# 6. verify catches missing coverage / orphan steps (none here) but reports missing files only post-implement
node "$ENGINE" verify --id "$ID" | grep -q '"ok": true' \
  || fail "verify should pass at planned status (files not required yet)"
pass "verify passes at planned (full coverage, no orphans)"

# 7. once implemented, missing mapped files must fail verify
node "$ENGINE" set --id "$ID" --status implemented >/dev/null
if node "$ENGINE" verify --id "$ID" >/dev/null 2>&1; then
  fail "verify should fail: mapped files src/a.js, src/b.js don't exist"
fi
pass "verify fails when implemented but mapped files are missing"

# create the files → verify passes
mkdir -p "$FIX/src"; : > "$FIX/src/a.js"; : > "$FIX/src/b.js"
node "$ENGINE" verify --id "$ID" | grep -q '"ok": true' || fail "verify should pass once files exist"
pass "verify passes once mapped files exist"

# 8. drift: a file outside the plan map warns; one inside does not
node "$ENGINE" drift --files "src/c.js" | grep -q "src/c.js" || fail "drift should warn on unmapped file"
node "$ENGINE" drift --files "src/a.js" | grep -q "src/a.js" && fail "drift should not warn on mapped file" || true
pass "drift warns on unmapped code, stays quiet on mapped code"

# 9. lifecycle: cancel is terminal and drops out of in-flight
node "$ENGINE" set --id "$ID" --status cancelled --note "test" >/dev/null
node "$ENGINE" list | grep -q "$ID" && fail "cancelled request should not be in-flight" || true
pass "cancel is terminal (drops from in-flight list)"

# 10. state stays schema-valid throughout
node "$ENGINE" validate | grep -q '"ok": true' || fail "state failed validation"
pass "state validates clean"

# --- shorthand spec ids + verdict gates (a system-lane request) ---
SID=$(node "$ENGINE" new-id --kind req --base "Add search" \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).id))')
node "$ENGINE" register --id "$SID" --slug "add-search" --title "Add search" \
  --lane system --author tester >/dev/null
SREQ="$FIX/docs/requests/add-search-${SID#REQ-}"
mkdir -p "$SREQ"
cat > "$SREQ/spec.md" <<EOF
---
id: $SID
---
- **$SID-01** — first.
- **$SID-02** — second.
EOF
# Plan references the spec items in SHORTHAND (-01 and bare 02), not full ids.
cat > "$SREQ/plan.md" <<EOF
---
id: $SID
---
| # | Step | Target files | Satisfies |
|---|------|--------------|-----------|
| 1 | do A | \`src/s1.js\` | -01 |
| 2 | do B | \`src/s2.js\` | 02 |
EOF
node "$ENGINE" set --id "$SID" --status planned --stage planned >/dev/null

# 11. verify accepts shorthand spec ids instead of misreporting them uncovered
node "$ENGINE" verify --id "$SID" | grep -q '"ok": true' \
  || fail "verify should accept shorthand -01 / 02 in the Satisfies column"
pass "verify accepts shorthand spec ids (-01 / 02)"

# 12. gate: system lane cannot reach implemented without a passing review
if node "$ENGINE" set --id "$SID" --status implemented >/dev/null 2>&1; then
  fail "gate should block implemented without a passing review (system lane)"
fi
pass "gate blocks implemented without review verdict PASS"

# 13. a passing review opens the implement gate
cat > "$SREQ/review.md" <<EOF
---
id: $SID
artifact: review
status: reviewed
verdict: PASS
---
ok
EOF
node "$ENGINE" set --id "$SID" --status reviewed --stage reviewed >/dev/null
node "$ENGINE" set --id "$SID" --status implemented --stage implemented >/dev/null \
  || fail "gate should allow implemented once review verdict is PASS"
pass "gate allows implemented after review PASS"

# 14. gate: verified needs QA VERIFIED *and* a clean verify (files must exist)
if node "$ENGINE" set --id "$SID" --status verified >/dev/null 2>&1; then
  fail "gate should block verified without a passing QA"
fi
mkdir -p "$FIX/src"; : > "$FIX/src/s1.js"; : > "$FIX/src/s2.js"
cat > "$SREQ/qa.md" <<EOF
---
id: $SID
artifact: qa
status: verified
verdict: VERIFIED
---
ok
EOF
node "$ENGINE" set --id "$SID" --status verified --stage verified >/dev/null \
  || fail "gate should allow verified after QA VERIFIED and clean verify"
pass "gate allows verified after QA VERIFIED + clean verify"

# 15. --override records a deliberate bypass instead of failing, and keeps state valid
OID=$(node "$ENGINE" new-id --kind req --base "Spike" \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).id))')
node "$ENGINE" register --id "$OID" --slug "spike" --title "Spike" --lane system >/dev/null
node "$ENGINE" set --id "$OID" --status implemented --override "spike, review to follow" >/dev/null \
  || fail "--override should allow a gated transition"
node "$ENGINE" validate | grep -q '"ok": true' || fail "state with an override record must stay valid"
pass "--override bypasses the gate and is recorded in valid state"

echo "vblueprint self-check: ALL PASSED"
