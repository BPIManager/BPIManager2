#!/usr/bin/env bash
# hook 共通ヘルパー。各スクリプトから source する。
PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
HANDOFF_DIR="$PROJECT_DIR/.claude/handoff"

# 作業ブランチの比較基準。staging が無い clone（CI・クラウド等）では origin/master に落とす
base_ref() {
  local r
  for r in staging origin/staging origin/master master; do
    git -C "$PROJECT_DIR" rev-parse --verify --quiet "$r^{commit}" >/dev/null && { echo "$r"; return; }
  done
}

current_branch() { git -C "$PROJECT_DIR" branch --show-current 2>/dev/null; }

# ブランチ名の / を - に置換したメモファイルのパス
handoff_file() {
  local b="${1:-$(current_branch)}"
  [ -n "$b" ] && echo "$HANDOFF_DIR/${b//\//-}.md"
}

# メモ本文に書かれた計画ファイルのパス（.claude/plans/ 配下に限る）を1つ返す
plan_path_in() {
  [ -f "$1" ] || return 0
  grep -oE '\.claude/plans/[A-Za-z0-9._/-]+\.md' "$1" | head -n 1
}

state_dir() {
  local d="${TMPDIR:-/tmp}/bpim2-claude-hooks"
  mkdir -p "$d" && echo "$d"
}
