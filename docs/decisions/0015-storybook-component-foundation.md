# 0015: UI の共通化は Storybook 上で Tailwind の部品として作り、画面への反映は段階を分ける

- **ステータス**: 採用
- **記録日**: 2026-12-16
- **対応**: [#757](https://github.com/BPIManager/BPIManager2/issues/757)

## 背景

ページごとに余白・角丸・文字サイズ・選択中の見た目が揃っていない。#757 で、Storybook 上で規格（トークン）と部品を作り、画面へ反映する段取りを決めた。最初の実装（PR #759）は規格・部品・画面への反映を 1 本にまとめ、約 600 ファイルを書き換えていた。

## 検討した選択肢

1. **レイアウトと文字を props で指定する独自部品**（PR #759 の案）: `Stack` / `Inline` / `Grid` / `Text` が `gap="lg"`・`textSize="11px"` のような props を Tailwind のクラスへ変換する。2700 行超のクラス対応表を持ち、全画面の `div`・`span` を置き換える
2. **Tailwind の className で書いた部品**（採用）: 繰り返し現れる UI の単位（切り替え、カード見出し、数値タイル、空状態、検索欄等）だけを部品にし、中身は className で書く。レイアウトは各画面の `flex`・`gap-*` のまま

## 結論と理由

2 を採用した。

- `coding-conventions.md` の「スタイルは Tailwind のユーティリティクラス」に沿う。1 は Tailwind の段階に別名（`lg` = `gap-3` 等）を付け直すため、読む人が対応表を覚える必要があり、props と className の混在も起きていた
- 部品化の価値は「見た目と振る舞い（a11y・キーボード操作・状態）を 1 か所で決める」ことにあり、`div` を `Stack` に変えても得られない
- 画面への反映を部品の追加と分けることで、見た目の変化を部品ごとにレビューできる。#757 の段階（1. 規格と部品 → 2. 洗練 → 3. 画面への反映）に合わせ、PR も段階ごとに分ける

あわせて次を決めた。

- 汎用の部品は `src/components/ui/complex/`、IIDX のドメインを持つ部品は `src/components/partials/common/` に置き、story は部品の隣に置く
- 既にある部品（`ActionConfirmDialog`、`FetchErrorState`、各種バッジ等）は作り直さず story を足す。見た目の調整は 2. で行う
- 部品の一覧と置き換え対象は `docs/design-guidelines/components.md` で管理し、3. で消し込む

> 部品の置き場所は [0016](0016-storybook-components-in-ui-complex.md) により上書き。
> 画面側のレイアウトを className で書くことは [0017](0017-box-style-props.md) により上書き。
