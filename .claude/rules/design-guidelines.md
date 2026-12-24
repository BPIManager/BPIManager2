---
paths:
  - "src/components/**"
---

# デザインガイドライン（目次と要点）

見た目の規約の目次。各項目の要点だけをここに書き、目安の表・理由・例外は `docs/design-guidelines/` の各ファイルにある。**該当する要素を新しく作る・見た目を変えるときは、そのファイルを読んでから書く**。Tailwind のキャノニカルクラス・shadcn/ui 優先は `coding-conventions.md`、フォルダ構成は `components.md`。

新規・変更したコードはこの規約に従う。既存の違反は触るついでに直す。

| ファイル | 読むとき | 要点 |
| --- | --- | --- |
| [spacing.md](../../docs/design-guidelines/spacing.md) | 要素を並べる・余白を決める | 兄弟の間隔は親の `gap-*` だけで取り、子に `mt-*`/`mb-*`・`space-y-*` を持たせない。同じ階層は同じ gap。目安は `gap-2` 同グループ / `gap-4` カード内 / `gap-6` ページ直下、カード内側は `p-4`。余白は決めた段（gap: 0.5/1/1.5/2/3/4/6/8、p: 3/4/5/6）だけ |
| [cards-radius.md](../../docs/design-guidelines/cards-radius.md) | カード・パネル・角丸 | カード（ボーダー＋背景）の中にカードを置かない（内側は tint・区切り線・余白で分ける）。最上位カードは `DashCard`（`rounded-xl`、手書きしない）、ボタン・入力 `rounded-lg`、内側ほど角丸は小さく |
| [icons.md](../../docs/design-guidelines/icons.md) | アイコンを置く | lucide を使い絵文字にしない。`text-xs` 横は `h-3.5 w-3.5`、`text-sm` 横は `h-4 w-4`。装飾は `aria-hidden`、単独で意味があれば `aria-label` |
| [typography.md](../../docs/design-guidelines/typography.md) | 文字サイズ・太さ・ラベル | 本文は `text-xs`、見出しは `text-sm`。`text-[10px]` 等の px 任意値は使わず段（`2xs`/`xs`/`sm`/`base`/`lg`/`xl`/`2xl`、数値専用の `3xl`〜）だけ。強調は `font-bold`→`font-black`、`font-semibold` は使わない。`uppercase`・トラッキング・アイブロウ・ダッシュ「—」・中黒つなぎを使わない。数値は `font-num`（`numeric`）、`font-mono` はコードのみ |
| [color.md](../../docs/design-guidelines/color.md) | 色・選択中・フォーカス | 色は `bpim-*` トークンだけ（生パレット色・16進直書き禁止。チャート系列色等は例外）。グラデ・グラデ文字・ぼかしオーブ禁止、ボーダーと強い影を重ねない。見た目の要素は量か状態を表すものだけ置く。テーマの色で塗る面（`BpiPoster`）は1画面に1つで、他のカードは `hue`（種類の色）を大きな数字とグラフだけに使う。選択中は `border-bpim-primary` ＋ `shadow-bpim-primary/20` の標準パターン。操作できる要素には `:focus-visible` |
| [motion.md](../../docs/design-guidelines/motion.md) | トランジション・アニメーション | `transition-all` 禁止（プロパティを名指し）、寸法はアニメーションさせない、大きさや位置の変化は `--ease-spring`、既定 `duration-200`、動きには `motion-reduce:`/`motion-safe:` |
| [help-and-overlays.md](../../docs/design-guidelines/help-and-overlays.md) | 説明文・ポップオーバー・ダイアログ・ドロワー・z-index | 機能の説明は地の文に書かず ？アイコンから開く（文章は `HelpTooltip`、図表はモーダル）。中身を見せる面は `ResponsiveSheet`（スマホ Vaul / PC Dialog）、はい/いいえの確認は `ActionConfirmDialog`。重なり順は既定の z スケール（ポップオーバー類 `z-1010`） |
| [hallmark.md](../../docs/design-guidelines/hallmark.md) | 規約の出どころを確かめる・機械チェックする | Hallmark Floor のうちアプリに合うものを取り込んでいる。架空の実績・ユーザーの声を載せない |
| [components.md](../../docs/design-guidelines/components.md) | 画面を作る・手書きの UI を書く前 | 共通部品（`DashCard`・`CardHeader`・`SegmentedControl`・`Notice`・`ResponsiveSheet`・`StatTile`・`EmptyState`・`SearchField`・`SettingRow` 等）の一覧と置き場所、手書き箇所の置き換え対象。story を持つ部品は `ui/complex/` に置く。部品は Tailwind の className で書く。画面側は `Box`・`Flex`・`Grid`・`Text` に並べ方と `textStyle`・`tone` だけを渡し、面・余白・状態は部品に持たせる（決定記録 0018） |
