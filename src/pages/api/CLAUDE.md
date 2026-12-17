# APIルート（`src/pages/api/`）

ルートと呼び出し元の対応は `docs/codemap.md`（`pnpm gen-codemap` で再生成）を Grep で引く。DBアクセスの規約は `.claude/rules/db-layer.md`。

## リクエストの流れ

```
pages/api/<path>.ts           # エンドポイント: メソッド判定・クエリ検証・レスポンス形式（v1/v2）だけ
  → src/middlewares/api/      # 認証・アクセス権・レート制限の共通ラッパー
  → src/lib/subhandlers/<ドメイン>/   # 業務ロジック。ルートファイルと 1:1 のファイル
  → src/lib/db/{domains,aggregates,orchestrators}/   # Kysely クエリ
```

- **エンドポイント**: `withUserApiHandler(parseQuery, handler)` 等で包み、`handler` では subhandler を呼んで `writeV1Result` / `writeV2Result`（`middlewares/api/apiResult.ts`）で返すだけにする。Kysely・`db` を直接 import しない
- **middlewares/api/**: `withUserApiHandler`（`checkUserAccess` による閲覧権チェック込み）、`withAuth`（Firebase ID トークン / API キー必須）、`withRateLimit`、`withApiOnProfile`、`publicCors`。新しい横断処理はここに足す
- **subhandlers/**: `handleXxx(req, access)` が `{ result }`（`ok()` / `err()`）を返す。配置・分割規約は `.claude/rules/coding-conventions.md`（ルートファイルと 1:1、`index.ts` はバレル、共有は `_shared.ts`）

## バージョン

- `v2/`: 自アプリのクライアント（`src/hooks`・`src/services/swr`）が使う。`${API_V2_PREFIX}`（`src/constants/logic/apiEndpoints.ts`）で組み立てる。レスポンスに `meta`（viewer/target）を付ける
- `v1/`: 外部公開 API（API キー・OpenAPI は `docs/openapi/`）。同じ subhandler を v2 と共有し、レスポンス形式だけ変える。互換性を壊さない
- ユーザー単位のデータは `v{1,2}/users/[userId]/` 以下（`scores`・`batches/[batchId]`・`stats/*`・`rivals/*`・`all-scores/*`・`ranking/*`・`notifications` 等）。サイト全体は `site/`、OAuth・MCP は `oauth/`・`mcp.ts`
