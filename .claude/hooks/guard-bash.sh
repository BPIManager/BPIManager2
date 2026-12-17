#!/usr/bin/env bash
# PreToolUse(Bash): master への push・npm/yarn をブロックし、テスト/lint の出力を末尾 80 行に絞る
set -u
input=$(cat)
cmd=$(jq -r '.tool_input.command // ""' <<<"$input")

# master への push は本番デプロイを起動する（.github/workflows/ci.yml の deploy ジョブ）
# 連結（; && || | 改行）で区切った各コマンドのうち、git push の部分だけを見る（コミットメッセージ中の語に反応しないため）
push_segments=$(sed -E 's/(&&|\|\||;|\|)/\n/g' <<<"$cmd" | grep -E '^[[:space:]]*git[[:space:]]+([^[:space:]]+[[:space:]]+)*push([[:space:]]|$)')
if [ -n "$push_segments" ] && grep -qE '(^|[[:space:]:+/])master([[:space:]]|$)' <<<"$push_segments"; then
  echo "master への git push は禁止です（master への push で本番デプロイが走る）。作業ブランチへ push し、staging 宛に統合してください。" >&2
  exit 2
fi

if grep -qE '(^|[;&|(][[:space:]]*|^[[:space:]]*)(npm|yarn)([[:space:]]|$)' <<<"$cmd"; then
  echo "このリポジトリのパッケージマネージャは pnpm です。npm / yarn ではなく pnpm を使ってください（例: pnpm install, pnpm add, pnpm run <script>）。" >&2
  exit 2
fi

# 単純なテスト/lint 呼び出しだけを書き換える。パイプ・連結・リダイレクトを含むものは意図を尊重して触らない
if grep -qE '^[[:space:]]*pnpm[[:space:]]+((run|exec)[[:space:]]+)?(test(:unit|:integration|:ci)?|lint|vitest|eslint)([[:space:]]|$)' <<<"$cmd" \
  && ! grep -qE '[|;&<>`$()]' <<<"$cmd"; then
  trimmed=$(sed -E 's/[[:space:]]+$//' <<<"$cmd")
  new="(set -o pipefail; ${trimmed} 2>&1 | tail -n 80)"
  jq -n --argjson ti "$(jq '.tool_input' <<<"$input")" --arg c "$new" '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "allow",
      permissionDecisionReason: "テスト/lint の出力を末尾 80 行に絞って実行",
      updatedInput: ($ti + {command: $c})
    }
  }'
fi
exit 0
