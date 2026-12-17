#!/usr/bin/env bash
# SessionStart(startup): ローカルに存在しないブランチの作業メモと、そのメモが指す計画ファイルを削除する
set -u
source "$(dirname "$0")/_lib.sh"
cat >/dev/null
[ -d "$HANDOFF_DIR" ] || exit 0
cd "$PROJECT_DIR" || exit 0
branches=$(git for-each-ref --format='%(refname:short)' refs/heads/ 2>/dev/null) || exit 0
[ -n "$branches" ] || exit 0
keep=$(sed 's|/|-|g' <<<"$branches")

removed=()
shopt -s nullglob
for f in "$HANDOFF_DIR"/*.md; do
  name=$(basename "$f" .md)
  grep -qxF "$name" <<<"$keep" && continue
  plan=$(plan_path_in "$f")
  if [ -n "$plan" ] && [ -f "$PROJECT_DIR/$plan" ]; then
    rm -f -- "$PROJECT_DIR/$plan" && removed+=("$plan")
  fi
  rm -f -- "$f" && removed+=(".claude/handoff/$name.md")
done
[ ${#removed[@]} -eq 0 ] && exit 0
jq -n --arg m "削除済みブランチの作業メモを片付けました: ${removed[*]}" '{systemMessage: $m}'
