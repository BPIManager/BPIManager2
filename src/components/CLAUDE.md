# コンポーネント（`src/components/`）

フォルダ内のファイル規則（`index.tsx`/`ui.tsx` の分け方）・Props 設計は `.claude/rules/components.md`、見た目の規約は `.claude/rules/design-guidelines.md`。部品の一覧は `docs/design-guidelines/components.md`。

## 置き場所の使い分け

```
components/
├── ui/                  # 見た目を持つ部品。色・余白・角丸・文字サイズ・影はここにだけ書く
│   ├── *.tsx            # shadcn/ui の素の部品（button, dialog, sheet 等）
│   └── complex/<ドメイン>/<部品>/   # props だけで描ける汎用・ドメイン表示部品（data/ form/ layout/ overlay/ iidx/ user/ 等）
└── partials/            # 部品を組み合わせて画面を作る。className にクラスを直書きしない
    ├── features/        # 特定の1ページからしか参照されないページ専用コンポーネント
    ├── common/          # 2つ以上の features/ページから再利用される共有コンポーネント
    ├── modal/           # ダイアログ・モーダル系
    └── shell/           # ページ全体の殻（認証ガード、レイアウト、プロフィール殻等）
```

- **features/**: 対応する `src/pages/` のページ 1 つからのみ import される。他の feature や `common/` から import しない
- **common/**: 単一目的なら `common/ComponentName/`、関連する複数をまとめるなら `common/PurposeName/SubComponent/`（例: `common/Auth/`, `common/Charts/`）
- features と common のどちらか迷ったら、実際の import 箇所を grep して自ページ以外から参照されているかで判断する
- **ui/complex/**: データ取得・外部状態を持たない（SWR・firebase・`src/services`・`src/lib/db`・context・ルーターを import しない。hook は `useTranslation` と `useMediaQuery` だけ。ESLint で検査）。足りない見た目は画面側で手書きせず、ここに部品を作るか既存部品を直す

## Storybook

- story は `ui/complex/` の部品にだけ置き、部品の隣に `<部品>.stories.tsx` で置く（それ以外の場所の `*.stories.tsx` は ESLint `bpim/stories-location` が指摘する）
- `title` は `<ドメイン>/<部品>`（フォルダと同じドメイン名。例: `Layout/DashCard`・`IIDX/ScoreRow`）。`component` には実際の部品を渡し、状態を持つラッパーは `render` の中だけで使う
- props だけで描ける状態（通常・空・読み込み中・エラー等）を story にする。設定は `.storybook/`、起動は `pnpm storybook`。テーマと表示言語はツールバーで切り替える
