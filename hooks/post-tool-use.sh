#!/usr/bin/env bash
# vblueprint PostToolUse hook: advisory drift warning when code is changed outside
# any active request's plan map. Non-blocking and quiet by design — it never
# fails the tool call, and says nothing when there are no in-flight requests.
set -euo pipefail

# Needs the node engine; without it, stay silent.
command -v node >/dev/null 2>&1 || exit 0

# The hook payload (with tool_input.file_path) arrives on stdin.
node "${CLAUDE_PLUGIN_ROOT}/bin/vblueprint.mjs" hook-drift 2>/dev/null || true
exit 0
