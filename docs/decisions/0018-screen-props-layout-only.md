# 0018: 画面側の Box 系は並べ方だけを受け、見た目は部品と名前付きの段で決める

- **ステータス**: 採用（[0017](0017-box-style-props.md) の「画面側の細かな見た目は props で書く」を上書き）
- **記録日**: 2026-12-16
- **対応**: [#757](https://github.com/BPIManager/BPIManager2/issues/757)

## 背景

0017 で画面側の className を `Box`・`Flex`・`Grid`・`Text` の props に置き換えたが、`fontSize`・`color`・`p`・`bg`・`rounded` 等を各画面がそのまま渡し直していた（見た目の props を持つ要素は 392 ファイル・3,521 個、文字の組み合わせ 440 通り、面の組み合わせ 642 通り）。書き方が className から props に変わっただけで、見た目を揃える仕組みになっていなかった。例として更新ログの数値タイルは `StatTile` があるのに、画面側で `DashCard` に `p`・`gap`・`fontSize="2xl"` を渡して作り直していた。

## 検討した選択肢

1. **0017 のまま、レビューで揃える**: 値の自由度が残るので、画面ごとに少しずつ違う見た目が増え続ける
2. **画面側の props を並べ方に限り、文字は名前付きの段で、面・余白・状態は部品で決める**（採用）

## 結論と理由

2 を採用した。

- 画面側（`partials/`・`pages/`）の Box 系で使えるのは並べ方の props（`direction`・`align`・`gap`・`cols`・幅と高さ・位置・`overflow`・`truncate` 等）だけ。`gap` は段（0.5/1/1.5/2/3/4/6/8）の値だけ。margin は `auto` と整列用の小さなずらし（px・0.5・1 とその負の値）だけ。枠を持たない入れ物の内側の余白は `pad`・`padX`・`padY`・`padT`・`padB`・`padL`・`padR` に段の名前（`none`・`xs`・`sm`・`md`・`lg`・`xl`・`2xl`・`3xl`・`4xl`）で渡す
- 文字は `textStyle`（役割: `caption`・`label`・`body`・`bodyStrong`・`lead`・`heading`・`title`・`display`・`hero`・`strong`）、`tone`（色の意味: `default`・`muted`・`subtle`・`primary`・`success`・`warning`・`danger`・`info`・`inverse`・`onAccent`）、`numeric`（数値の書体）、`prose`（複数行の文の行間）で選ぶ。サイズ・太さ・行間の組み合わせは `textStyle` の定義 1 か所で決まる
- 背景・枠・角丸・影・面（枠や背景を持つもの）の内側の余白・hover 等の状態は `ui/complex/` の部品が持つ。画面側で足りないときは部品を作るか、既存の部品に variant を足す
- lint の `bpim/no-box-visual-props` が画面側の見た目の props を指摘する
- 部品（`ui/`）の中では従来どおり className と Box 系の全 props を使ってよい
