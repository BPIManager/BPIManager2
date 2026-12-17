#!/usr/bin/env bash
# ステータスライン: モデル・ブランチ・コンテキスト使用量
input=$(cat)
model=$(jq -r '.model.display_name // "?"' <<<"$input")
dir=$(jq -r '.workspace.current_dir // .cwd // "."' <<<"$input")
branch=$(git -C "$dir" branch --show-current 2>/dev/null)
read -r pct used size < <(jq -r '
  (.context_window // {}) as $c
  | ($c.current_usage // {}) as $u
  | (($u.input_tokens // 0) + ($u.cache_creation_input_tokens // 0) + ($u.cache_read_input_tokens // 0)) as $used
  | "\(($c.used_percentage // null) | if . == null then "-" else (. | floor | tostring) end) \($used) \($c.context_window_size // 0)"' <<<"$input")
ctx="ctx ${pct}%"
[ "${used:-0}" -gt 0 ] && ctx+=" ($((used / 1000))k/$((size / 1000))k)"
echo "[$model] ${branch:-detached} | $ctx"
