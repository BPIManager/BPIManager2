#!/usr/bin/env bash
# Stop: 直近 assistant メッセージの usage からコンテキスト量を概算し、100k/150k/200k を超えたら各段階 1 回だけ通知する
set -u
source "$(dirname "$0")/_lib.sh"
input=$(cat)
[ "$(jq -r '.stop_hook_active // false' <<<"$input")" = "true" ] && exit 0
transcript=$(jq -r '.transcript_path // ""' <<<"$input")
sid=$(jq -r '.session_id // ""' <<<"$input")
[ -f "$transcript" ] && [ -n "$sid" ] || exit 0

tokens=$(tac "$transcript" 2>/dev/null \
  | jq -c 'select(.type == "assistant" and (.isSidechain | not) and .message.usage != null) | .message.usage' 2>/dev/null \
  | head -n 1 \
  | jq '(.input_tokens // 0) + (.cache_creation_input_tokens // 0) + (.cache_read_input_tokens // 0) + (.output_tokens // 0)' 2>/dev/null)
[ -n "$tokens" ] || exit 0

dir=$(state_dir)
hit=""
for t in 100000 150000 200000; do
  [ "$tokens" -ge "$t" ] || continue
  flag="$dir/ctx-$sid-$t"
  [ -e "$flag" ] && continue
  touch "$flag"
  hit=$t
done
[ -n "$hit" ] || exit 0
jq -n --arg m "コンテキストが約 $((tokens / 1000))k トークンに達しました（$((hit / 1000))k 超）。区切りの良いところで /handoff → /clear を検討してください。" '{systemMessage: $m}'
