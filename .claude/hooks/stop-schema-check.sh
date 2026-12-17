#!/usr/bin/env bash
# Stop: migrations/schema.sql を変えたのに src/types/db.ts（kysely-codegen 生成物）が未更新なら警告する
set -u
source "$(dirname "$0")/_lib.sh"
input=$(cat)
[ "$(jq -r '.stop_hook_active // false' <<<"$input")" = "true" ] && exit 0
cd "$PROJECT_DIR" || exit 0
base=$(base_ref); [ -n "$base" ] || exit 0
mb=$(git merge-base "$base" HEAD 2>/dev/null) || exit 0
changed=$( { git diff --name-only "$mb"; git ls-files --others --exclude-standard -- migrations/schema.sql src/types/db.ts; } 2>/dev/null)
grep -qx 'migrations/schema.sql' <<<"$changed" || exit 0
grep -qx 'src/types/db.ts' <<<"$changed" && exit 0

# 同じ schema.sql の内容に対しては 1 セッション 1 回だけ通知する
sid=$(jq -r '.session_id // "nosession"' <<<"$input")
flag="$(state_dir)/schema-$sid-$(git hash-object migrations/schema.sql)"
[ -e "$flag" ] && exit 0
touch "$flag"
jq -n '{systemMessage: "migrations/schema.sql が変更されていますが src/types/db.ts が未更新です。kysely-codegen で型を再生成してください。"}'
