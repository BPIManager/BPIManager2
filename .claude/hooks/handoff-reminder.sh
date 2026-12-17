#!/usr/bin/env bash
# Stop: このターンでファイルを編集したのに作業メモを更新していなければ通知する
set -u
source "$(dirname "$0")/_lib.sh"
input=$(cat)
[ "$(jq -r '.stop_hook_active // false' <<<"$input")" = "true" ] && exit 0
transcript=$(jq -r '.transcript_path // ""' <<<"$input")
[ -f "$transcript" ] || exit 0
memo=$(handoff_file) || exit 0
[ -n "$memo" ] || exit 0

# 末尾から直近のユーザー入力までを走査し、編集されたファイルパスを集める
edited=$(tac "$transcript" 2>/dev/null | jq -r '
  if .type == "user" and (.isMeta | not) and (.isSidechain | not)
     and ((.message.content | type) == "string" or any(.message.content[]?; .type == "text"))
  then "__TURN_START__"
  elif .type == "assistant" and (.isSidechain | not)
  then (.message.content[]? | select(.type == "tool_use" and (.name | test("^(Edit|Write|MultiEdit|NotebookEdit)$"))) | (.input.file_path // .input.notebook_path // empty))
  else empty end' 2>/dev/null | awk '/^__TURN_START__$/ {exit} {print}')
[ -n "$edited" ] || exit 0
grep -qxF "$memo" <<<"$edited" && exit 0
# メモ・計画ファイル自体の編集だけなら通知しない
grep -qvE '/\.claude/(handoff|plans)/' <<<"$edited" || exit 0
jq -n --arg m "このターンでファイルを編集しましたが作業メモ（${memo#"$PROJECT_DIR"/}）は未更新です。区切りなら /handoff で更新してください。" '{systemMessage: $m}'
