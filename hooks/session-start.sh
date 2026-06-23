#!/usr/bin/env bash
# vblueprint SessionStart hook: gently remind about in-flight requests.
# Prefers the node engine; falls back to jq; silent if neither is available
# or the repo isn't using vblueprint.
set -euo pipefail

STATE="${CLAUDE_PROJECT_DIR:-.}/docs/.state.json"
[ -f "$STATE" ] || exit 0

if command -v node >/dev/null 2>&1; then
  node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" status --hook 2>/dev/null || true
  exit 0
fi

# Fallback: jq only.
command -v jq >/dev/null 2>&1 || exit 0
inflight=$(jq -r '
  .requests // {}
  | to_entries
  | map(select(.value.status != "verified" and .value.status != "cancelled" and .value.status != "superseded"))
  | .[]
  | "  • \(.key)  [\(.value.lane)/\(.value.status)]  \(.value.title)"
' "$STATE" 2>/dev/null || true)

if [ -n "${inflight}" ]; then
  echo "vblueprint — in-flight requests (resume with /vblueprint:vblueprint-status):"
  echo "${inflight}"
fi
exit 0
