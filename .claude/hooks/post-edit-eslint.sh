#!/usr/bin/env bash
# PostToolUse(Edit|Write|MultiEdit): 編集した .ts/.tsx に eslint --fix をかけ、エラーが残ったときだけ Claude に返す
set -u
source "$(dirname "$0")/_lib.sh"
input=$(cat)
file=$(jq -r '.tool_input.file_path // ""' <<<"$input")
case "$file" in *.ts|*.tsx) ;; *) exit 0 ;; esac
[ -f "$file" ] || exit 0
case "$file" in "$PROJECT_DIR"/*) ;; /*) exit 0 ;; esac

cd "$PROJECT_DIR" || exit 0
out=$(pnpm exec eslint --fix --quiet --no-warn-ignored --format json "$file" 2>/dev/null)
status=$?
[ $status -eq 0 ] && exit 0
# 1 = lint エラー。それ以外（設定エラー・未インストール等）は作業を止めない
[ $status -eq 1 ] || exit 0
summary=$(jq -r --arg root "$PROJECT_DIR/" '.[] | (.filePath | ltrimstr($root)) as $p
  | .messages[] | select(.severity == 2)
  | "\($p):\(.line):\(.column) \(.message | split("\n")[0]) [\(.ruleId // "-")]"' <<<"$out" 2>/dev/null | head -n 15)
[ -n "$summary" ] || exit 0
jq -n --arg r "eslint エラー（--fix 適用後に残ったもの）:
$summary" '{decision: "block", reason: $r}'
exit 0
