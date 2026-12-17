#!/usr/bin/env bash
# SessionStart(startup|clear|resume): ブランチの作業メモ・計画ファイルと、git から機械的に取れる状態を context に入れる
set -u
source "$(dirname "$0")/_lib.sh"
cat >/dev/null
cd "$PROJECT_DIR" || exit 0
branch=$(current_branch); [ -n "$branch" ] || exit 0
base=$(base_ref)
memo=$(handoff_file "$branch")

ctx="## 作業状態（SessionStart hook が自動出力）
ブランチ: $branch（比較基準: ${base:-なし}）"
if [ -n "$base" ] && mb=$(git merge-base "$base" HEAD 2>/dev/null); then
  ctx+="

### git diff --stat（$base との分岐点 → 作業ツリー）
$(git diff --stat=100 "$mb" | tail -n 30)"
fi
ctx+="

### 直近5コミット
$(git log --oneline -5)"

msg=""
if [ -f "$memo" ]; then
  ctx+="

### 作業メモ（${memo#"$PROJECT_DIR"/}）
$(cat "$memo")"
  lines=$(wc -l <"$memo")
  [ "$lines" -gt 80 ] && msg="作業メモが ${lines} 行あります（上限 80 行）。/handoff で圧縮してください。"
  plan=$(plan_path_in "$memo")
  if [ -n "$plan" ] && [ -f "$PROJECT_DIR/$plan" ]; then
    ctx+="

### 計画ファイル（$plan）
$(cat "$PROJECT_DIR/$plan")"
  fi
else
  ctx+="

作業メモ（${memo#"$PROJECT_DIR"/}）はまだありません。"
fi

# additionalContext は 1 文字列 10,000 文字が上限。末尾（計画ファイル側）から切る
if [ ${#ctx} -gt 9500 ]; then
  ctx="${ctx:0:9500}
…（長すぎるため以降省略。必要なら該当ファイルを Read すること）"
fi

jq -n --arg c "$ctx" --arg m "$msg" '
  {hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $c}}
  + (if $m == "" then {} else {systemMessage: $m} end)'
