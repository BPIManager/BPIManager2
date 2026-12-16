# 色と状態の表現

目次と要点は `.claude/rules/design-guidelines.md`。

## 色: `bpim-*`セマンティックトークンを使う

- `src/styles/globals.css`でテーマ（ライト/ダーク等）ごとに定義されたCSS変数がTailwindユーティリティとして公開されている: `bg/text/border-bpim-{bg,surface,surface-2,overlay,primary,primary-dim,border,border-dim,text,muted,subtle,success,danger,warning,info}`。テキスト・背景・ボーダー・状態色（成功/エラー/警告/情報）は必ずこれらのトークンを使い、生のTailwindパレット色（`red-500`・`emerald-400`等）を意味づけ（成功/危険/警告/情報や本文/ボーダー/サーフェス）の代わりに使わない
- 色の直書き（`border-[#00B900]/30`のような16進・`rgb()`の任意値クラス）は禁止。外部ブランド色（LINE・Discord等のボタン色）も、`globals.css`にトークンを定義してそのユーティリティ名で使う
- 例外: 月間レビュー（`partials/features/MonthlyReview/`）は共有画像として書き出す独自デザインのため、生のパレット色・16 進の直書きを認める。`no-classname-style` の対象からも外している
- 例外: ランキング色分け・チャート系列色・グラフの凡例のような、テーマの意味を持たない一回限りの装飾色は生のTailwindパレット色を使ってよい。ただし同じ色の組を複数ファイルで繰り返すなら`src/constants/theme/`に定数としてまとめる
- 不透明度は`bpim-*`トークンに`/NN`サフィックスを付けて表現する（独自の`opacity-*`ユーティリティではなく）。目安: `/5〜/20`は薄いtint背景、`/30〜/50`はボーダー・オーバーレイ、`/60〜/80`はスクリム（`bg-bpim-overlay/50`等）
- 禁止する装飾: 紫→青のグラデーション、グラデーション文字（`bg-clip-text text-transparent`）、`blur-[120px]`級のぼかした光彩（オーブ）の背景。強調は単色のトークン・ウェイトで行う
- 境界線付きの要素に`shadow-xl`/`shadow-2xl`を重ねない。「明確な縁」か「影による浮き」のどちらか一方に決める

## 面の階層（`bg` / `surface` / `surface-2` / `overlay`）

下から順に重なる面として使い分ける。同じ面を入れ子にせず、1段ずつ上げる。

| トークン | 用途 |
| --- | --- |
| `bg-bpim-bg` | ページの地 |
| `bg-bpim-surface` | 最上位のカード・パネル |
| `bg-bpim-surface-2` | カード内の tint ブロック・入力欄・リスト行 |
| `bg-bpim-overlay` | ポップオーバー・メニュー、ホバー時や未選択の選択肢の地 |

## 選択中/アクティブ状態の表現

- カード・選択肢が「選択中」であることを示す標準パターン: `border-bpim-primary bg-bpim-surface shadow-[0_0_0_3px] shadow-bpim-primary/20`。独自の`ring-*`/アウトラインを都度発明せず、このパターンに揃える
- フォーカス: すべての操作可能な要素に`:focus-visible`の見た目を持たせ、遅延なく表示する（`transition`を掛けない）。shadcn/uiプリミティブは対応済みなので、`<div onClick>`等の独自要素を作る場合に必ず付ける（そもそも`<button>`を使う）
