<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## プロジェクト共通ルール

`CLAUDE.md` と `.claude/rules/` を、Claude と Codex が共有するルールの正本とする。作業開始時に `CLAUDE.md` と次の常時適用ルールを読む。

- `.claude/rules/coding-conventions.md`
- `.claude/rules/iidx-domain-knowledge.md`
- `.claude/rules/git-workflow.md`
- `.claude/rules/issue-driven-development.md`
- `.claude/rules/spec-documentation.md`

対象ファイルや作業に応じて、次のルールも作業前に読む。各ファイルの `paths` は適用範囲を示しており、Codex では自動読み込みを前提とせず明示的に読む。

- `src/components/` の作業: `.claude/rules/components.md` と `.claude/rules/design-guidelines.md`。見た目を変更する場合は、後者から該当する `docs/design-guidelines/` のファイルも読む。
- `src/lib/db/`、`src/pages/api/`、`src/lib/mcp/tools/`、`src/lib/cron/` の作業: `.claude/rules/db-layer.md`。

共通ルールを変更する場合は正本を更新し、この一覧に追加・削除を反映する。ユーザーの指示とツールの上位指示がある場合はそれらを優先する。
