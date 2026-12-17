---
paths:
  - "src/components/**"
---

# コンポーネント（`src/components/`）の規約

## 見た目を書く場所

- 見た目（色・余白・角丸・文字サイズ・影）は `src/components/ui/` の部品に書く。汎用の部品と、props だけで描けるドメインの表示部品は `ui/complex/<ドメイン>/<部品>/<部品>.tsx` に置き、story を隣に `<部品>.stories.tsx` で置く（story は `ui/complex/` にだけ置く。ドメインの一覧は `docs/design-guidelines/components.md`）
- `partials/`・`pages/` は部品を組み合わせて画面を作る場所。`className` にクラスを直書きしない。並べ方は `ui/complex/layout/box/` の `Box`・`Flex`・`Grid`・`Text` の props で書き（`<Flex direction="col" gap={4}>`。新しい値を使ったら `pnpm gen-box-safelist`）、文字は `textStyle`・`tone`・`numeric` で、枠のない入れ物の内側の余白は `pad`・`padX`・`padY` 等に段の名前（`sm`・`lg` 等）で選ぶ。`p`・`bg`・`border`・`rounded`・`fontSize`・`color`・`_hover` 等の見た目の props は画面では渡さない（決定記録 0018、lint の `bpim/no-box-visual-props`）
- 足りない見た目は画面側で手書きせず、`ui/complex/` に部品を作るか既存の部品を直す。部品の一覧は `docs/design-guidelines/components.md`
- lint の `bpim/no-classname-style`・`bpim/no-box-visual-props`（warn）が `partials/`・`pages/` の直書きを指摘する。警告は 0 件を保つ。月間レビューは例外

## 置き場所

`ui/`・`partials/{features,common,modal,shell}` の使い分けと Storybook の置き場所は `src/components/CLAUDE.md` を参照。

## `components/partials/` ファイル規則

各カテゴリの中でも、コンポーネントは**必ずフォルダ単位**で管理する。単体の `機能名.tsx` は作らない。

```
common/FeatureName/         # 機能名フォルダ（必須）
    ├── index.tsx         # ロジック含む（データフェッチ、状態管理等）
    ├── ui.tsx            # 純粋なUI関数のみ（副作用なし）
    ├── skeleton.tsx      # スケルトンUI（任意）
    └── errors.tsx        # エラー表示（任意）
```

- `ui.tsx` に置いてよいのは、翻訳・テーマ/チャート色などの表示専用フック、UI内ローカルのstate（開閉・hover・入力中の文字列）、イベントハンドラ内の `useRouter` による画面遷移、スクロール位置・リサイズ・仮想リストのセンチネルのような表示に閉じたDOM同期の `useEffect`。データ取得（SWR・`fetch`）、Context由来のデータ（`useUser`・`useStatsFilter`等）、localStorage等の外部状態の読み書きは `index.tsx`（または同フォルダのprivateな分割ファイル）に置き、`ui.tsx` へはpropsで渡す
- ロジックを持つのに `index.tsx` が無い（`ui.tsx` だけの）コンポーネントは、`ui.tsx` に分離せず `index.tsx` に置く
- 共通化可能な汎用ロジックは `/utils` または `/services`、型定義は `/types` に格納
- UI のみのコンポーネントでも必ずフォルダを作り `index.tsx` に配置（`ui.tsx` に分離するかはロジックの有無で判断）
- この規則は主に「他の機能から再利用される独立したコンポーネント」を対象とする。あるフォルダの `index.tsx`/`ui.tsx` を読みやすくするために内部でのみ使う分割ファイル（例: `AdvancedFilter/BpmSection.tsx` のような private なセクション分割）はそのフォルダ内に置いてよく、個別にフォルダ化する必要はない
- 2つ以上のコンポーネントで見た目や構造(モーダルの殻、カードのレイアウト等)が重複したら、それらの最も近い共通の親フォルダ直下に共有プレゼンテーション用コンポーネントとして切り出し、差分だけを `children` / props で渡す。複数の**feature**をまたいで再利用される場合は `partials/` 直下や `common/` に、単一feature内の複数コンポーネントで再利用される場合はそのfeatureフォルダ直下に置く（例: `features/Import/`配下の複数モーダルで共有される`features/Import/ResultModalShell/`）

## Props設計

- 1つのコンポーネントが複数の独立した機能領域(タブ、セクション等)を扱う場合、フラットなpropsを並べるのではなく機能単位でオブジェクトにグルーピングする（例: `score: ScoreImportProps` / `tower: TowerImportProps`）。目安として1コンポーネントのpropsが10個を超えたらグルーピングを検討する
- グルーピングだけでは結合度は下がらない。グルーピング後もleaf数が多いなら、JSX上独立したセクションごとにコンポーネント分割を優先する
- Contextは複数箇所から参照される横断的な状態(認証ユーザー・ロケール・フィルタ等の既存Context群)に限定し、単一呼び出し元の親子間受け渡しには使わない
