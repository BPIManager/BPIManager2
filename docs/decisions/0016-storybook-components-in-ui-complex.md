# 0016: Storybook に載せる部品は `ui/complex/` に集め、`partials/` には story を置かない

- **ステータス**: 採用（0015 の置き場所の決定を上書き）
- **記録日**: 2026-12-16
- **対応**: [#757](https://github.com/BPIManager/BPIManager2/issues/757)

## 背景

0015 では、汎用の部品を `ui/complex/`、IIDX のドメインを持つ部品を `partials/common/` に置き、story は部品の隣に置くと決めた。その結果、story が `ui/complex/` と `partials/` の両方に散らばり、共通部品の一覧を 1 か所で見渡せなかった。

## 検討した選択肢

1. 0015 のまま、ドメイン部品とその story を `partials/common/` に置く
2. story を持つ部品はドメインの有無を問わず `ui/complex/` に置く（採用）

## 結論と理由

2 を採用した。

- 「共通部品＝`ui/complex/` にあるもの」と 1 か所で判断できる。`partials/` は画面に紐づくコンポーネントの置き場に専念させる
- props だけで描ける表示部品（バッジ・確認ダイアログ・エラー表示・ページ見出し・ページ送り等）は、ドメインを持っていてもデータ取得を持たないため `ui/complex/` の制約（SWR・Firebase を持たない）に収まる
- `partials/` に story を持つ部品が見つかったら `ui/complex/` へ移す。データ取得を持つ部品は、表示部分だけを切り出して `ui/complex/` に置く
