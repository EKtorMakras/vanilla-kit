#!/bin/bash
# Enforces reading .claude/context/CODE_STYLE.md before writing or editing library
# or playground files (CLAUDE.md requires it, but that is easy to skip).
#
# Registered under two hook events, both calling this one script:
#   - PostToolUse (Read): marks CODE_STYLE.md as read for this session.
#   - PreToolUse (Write|Edit): blocks scss/, src/ and playground/ edits until it is marked.
SENTINEL_DIR="/tmp/claude-code-style-sentinel"

input=$(cat)

tool_name=$(printf '%s' "$input" | jq -r '.tool_name // empty')
file_path=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
session_id=$(printf '%s' "$input" | jq -r '.session_id // empty')
sid_safe=$(printf '%s' "$session_id" | tr -cd 'A-Za-z0-9_-')

case "$tool_name" in
Read)
    case "$file_path" in
    */.claude/context/CODE_STYLE.md)
        mkdir -p "$SENTINEL_DIR"
        touch "$SENTINEL_DIR/$sid_safe"
        ;;
    esac
    ;;
Write | Edit)
    case "$file_path" in
    */scss/* | */src/* | */playground/*)
        if [ ! -f "$SENTINEL_DIR/$sid_safe" ]; then
            printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"Read .claude/context/CODE_STYLE.md before writing or editing files under scss/, src/ or playground/ (required per CLAUDE.md). Read it now, then retry this edit."}}'
        fi
        ;;
    esac
    ;;
esac

exit 0
