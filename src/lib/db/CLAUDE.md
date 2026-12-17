# DB層（`src/lib/db/`）

クエリの書き方・配置判断フロー・ファサード禁止は `.claude/rules/db-layer.md`。関数ごとの呼び出し元は `docs/codemap.md` を Grep で引く。スキーマは `migrations/schema.sql`、型は `src/types/db.ts`（kysely-codegen 生成）。

## 構成と役割

```
db/
├── domains/        # 単一テーブルを所有するドメインリポジトリ（例: scores/, songs/, users/）
├── orchestrators/  # 複数ドメインの書き込みを跨ぐトランザクション調整役
├── aggregates/     # 複数ドメインを跨ぐ読み取り専用の集計・複合ビュー（例: stats/, siteStats/）
├── shared/         # 副作用のない共通クエリビルダー・ヘルパー（例: latestScore/, songDef.ts）
└── index.ts        # Kysely接続シングルトン（上記4分類のいずれにも属さないインフラ層）
```

- **domains/**: 単一テーブルの読み書き。他ドメインのテーブルへ直接クエリを書かない。書き込みメソッドは第一引数に `trx: Transaction<Database>` を取り、呼び出し元のトランザクションに参加できるようにする
- **orchestrators/**: `db.transaction().execute(trx => ...)` を開始し、各 `domains/` のメソッドを呼ぶだけ。自身では個別テーブルへクエリを書かない
- **aggregates/**: 横断 JOIN・集計の読み取り専用ビュー。単純な単一テーブル参照は `domains/` のメソッドへ委譲し、分離すると性能が大きく落ちる JOIN だけ直接書く（理由をコメントで残す）
- **shared/**: `domains/`・`aggregates/` から使う純粋なクエリ部品。`db` インスタンスを持たず、クエリビルダーを引数で受け取る

## 依存方向（ESLint `no-restricted-imports` で検査）

```
orchestrators → domains → shared
aggregates    → domains → shared
```

- `domains/` から `orchestrators/`・`aggregates/` を import しない（逆方向の依存）
- `shared/` から `@/lib/db`（接続インスタンス）を import しない
- 呼び出し元（`pages/api`・`lib/subhandlers`・`lib/mcp/tools`・`lib/cron`）は `db` を import せず、各層の公開メソッドを呼ぶ
