# BPIManager2

## プロジェクト概要

beatmania IIDXのスコア管理Webアプリ。技術スタック・セットアップ・コマンド一覧・ディレクトリ構成は [README.md](README.md) を参照。

## アーキテクチャ

- **Pages Router**（App Routerではない）: `src/pages/` 以下。`pages/api/` はAPIルート
- **データフェッチ**: クライアントはSWR (`src/services/swr/`)、サーバーはKysely (`src/lib/db/`)
- **パスエイリアス**: `@/` → `src/`
- **DB型**: `src/types/db.ts` はkysely-codegenで自動生成
- **認証**: Firebase Auth（クライアント） + Firebase Admin（APIルート）
- **テスト**: vitest + @testing-library/react、`test/unit`（外部依存なし）/ `test/integration`（devサーバー等が前提）に分離。詳細は [test/README.md](test/README.md)

## コアドメイン

### BPI計算 (`src/lib/bpi/index.ts`)

`BpiCalculator` 静的クラス:

- `calc(exScore, song)` → 単曲BPI
- `calcFromBPI(targetBpi, song)` → 目標BPIに必要なEXスコア
- `calculateTotalBPI(allBpis, totalSongCount)` → 総合BPI（べき乗平均）
- `estimateRank(totalBpi)` → 皆伝内推定順位

### DBスキーマ主要テーブル

`songs`, `scores`, `logs`(バッチ単位のスコア更新), `users`, `follows`, `allSongs`/`allScores`(全難易度), `userRadarCache`, `notifications`, `userRoles`, `discordLinks`

### API構造

`/api/v2/`（自アプリのクライアント用）と `/api/v1/`（外部公開）。ユーザー単位のデータは `users/[userId]/` 以下。流れ（エンドポイント → middlewares → subhandlers → db）は `src/pages/api/CLAUDE.md`。

## よく参照する型

- `Song`, `Score`, `User`, `AllScores` → `src/types/db.ts`
- `IBpiBasicSongData` → `src/types/songs/bpi.ts`
- IIDXバージョン → `src/types/iidx/version.ts`
- 難易度 → `src/types/iidx/difficulty.ts`

## 詳細ルール（`.claude/rules/`）とサブディレクトリの CLAUDE.md

`paths` 付きのルールとサブディレクトリの CLAUDE.md は、該当パスのファイルを読み書きしたときに自動で読み込まれる。

- `coding-conventions.md` — 全般のコーディング規約（常時）
- `iidx-domain-knowledge.md` — beatmania IIDX特有のドメイン知識（BPI・皆伝・アリーナ・レーダーチャート等、常時）
- `git-workflow.md` — commit作成・issueとの紐付け（常時）
- `issue-driven-development.md` — issue駆動開発の運用（`spec-ready`ラベル・マージ方式・PR粒度等）。`.github/`・`docs/proposals/`・`docs/decisions/` を触るときと、issue-runner / codebase-audit スキルから読む
- `spec-documentation.md` — 仕様提案書・決定記録（`docs/proposals/`・`docs/decisions/` を触るとき）
- `db-layer.md` — `src/lib/db/`・`src/pages/api/`・`src/lib/mcp/tools/`・`src/lib/cron/` を触るとき
- `components.md`・`design-guidelines.md` — `src/components/` を触るとき（ビジュアル規約の詳細は `docs/design-guidelines/`）
- `src/lib/db/CLAUDE.md`（層の役割と依存方向）、`src/pages/api/CLAUDE.md`（リクエストの流れ）、`src/components/CLAUDE.md`（置き場所の使い分け・Storybook）

## 探索と計画

- ファイルの場所探し（「〜はどこ」「〜の呼び出し元」）は `locator` サブエージェントに任せ、メインのコンテキストでは広く Grep / Read しない。API ルート・DB 関数の対応表は `docs/codemap.md`（`pnpm gen-codemap` で再生成）
- 計画（plan mode を含む）には、変更するファイルのパスと、各ファイルで何を変えるかを必ず書く

## 作業メモ（handoff）

ブランチごとの作業状態を `.claude/handoff/<ブランチ名の / を - に置換>.md` に残す（gitignore 済み）。SessionStart hook が自動で読み込み、`/handoff` コマンドで更新する（テンプレートは `.claude/commands/handoff.md`）。

- コード変更タスクの完了時・中断時に、Edit で差分更新する（全文を書き直さない）
- 完了した項目は「完了: 〜」の 1 行に圧縮する。解決済みのハマりどころや古い方針は削除する
- 80 行以内に保つ
- 質問への回答だけのターンでは更新しない
- 方針・手順は計画ファイル（`.claude/plans/`）に任せ、メモには重複させない。メモには計画ファイルのパスだけを書く

## Compact instructions

compact するときは、コードの変更内容（変更したファイルのパスと要点）とテスト・lint・ビルドの結果を優先して残す。探索の途中経過や読んだだけのファイルの内容は落としてよい。
