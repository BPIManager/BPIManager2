# 0017: 画面側の見た目は Box・Flex・Grid・Text の props で書く

- **ステータス**: 採用（[0015](0015-storybook-component-foundation.md) の「レイアウトは各画面の className のまま」を上書き）。画面側の見た目の props は [0018](0018-screen-props-layout-only.md) により上書き
- **記録日**: 2026-12-16
- **対応**: [#757](https://github.com/BPIManager/BPIManager2/issues/757)

## 背景

0015 で部品は Tailwind の className で書き、画面のレイアウトは各画面の `flex`・`gap-*` のままとした。その後 `bpim/no-classname-style`（warn）で `partials/`・`pages/` の className 直書きを指摘するようにしたが、警告は約 5,800 件あり、並べ方を許すかどうかで線引きも曖昧だった。警告を 0 件にし、画面側に見た目を直書きできない状態にしたい。

## 検討した選択肢

1. **並べ方のクラス（flex・grid・gap 等）は lint で許す**: 残る警告は減るが、どこまでが並べ方かの判断が人によって割れる。色・文字サイズの直書きは残る
2. **0015 で退けた別名つきの props 部品**（PR #759 の案）: `gap="lg"` のように Tailwind の段階へ別名を付け直す。対応表を覚える必要がある
3. **値は Tailwind のままの props 部品**（採用）: `Box`・`Flex`・`Grid`・`Text` が `p={4}`・`gap={2}`・`bg="bpim-surface"`・`fontSize="xs"` を受け、そのまま `p-4`・`gap-2`・`bg-bpim-surface`・`text-xs` にする。画面幅は `p={{ base: 2, md: 4 }}`、状態は `_hover={{ bg: "bpim-overlay" }}`

## 結論と理由

3 を採用した。

- 値は Tailwind の段階そのままなので、2 のような別名の対応表を覚える必要がない。props 名は CSS の性質名（`direction`・`align`・`fontWeight` 等）
- props の型が使える値（`bpim-*` トークン・段階）を絞るので、生の色や px 値の直書きが型で止まる。生の色は例外用の一覧（`PALETTE_COLORS`）に載せたものだけ
- Tailwind は文字列しか拾わないため、props の値は `pnpm gen-box-safelist` がコードから集めて `src/styles/box-safelist.css` に書き出す。値はリテラル（三項演算子・`&&` は可）で書き、古ければ unit テストが落ちる
- `ui/` の部品（DashCard・ResponsiveSheet 等）は今後も className で書く。props 部品は画面側（`partials/`・`pages/`）で部品を組み合わせるときの並べ方・細かな調整用
- 既存の className は変換スクリプトで一括で置き換えた（約 5,600 要素）。グラデーション・`uppercase`・トラッキング・定義のない色トークンはガイドラインに合わせて外した
