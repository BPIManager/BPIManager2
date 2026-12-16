# トランジション・アニメーション

目次と要点は `.claude/rules/design-guidelines.md`。

## トランジション・アニメーション（`transition-*`/`duration-*`）

- `transition-all`は使わない。変化するプロパティを名指しする: 色・背景色・ボーダー色なら`transition-colors`、`opacity`なら`transition-opacity`、`transform`なら`transition-transform`、複数なら`transition-[color,opacity]`のように列挙する
- `width`/`height`/`top`/`left`はアニメーションさせない（レイアウトを再計算して重くなる）。プログレスバー・グラフの棒のようなデータに応じた伸縮は、`transform: scaleX()`（`origin-left`）や`clip-path`で表現する
- durationは`duration-200`をデフォルトとする。shadcn/uiのオーバーレイ系プリミティブ（dialog/sheet/select/popover/dropdown/combobox）は`duration-100`に揃えられているため、それらに合わせて触る場合は`duration-100`のままにする。データに応じて伸縮する演出のみ`duration-500`以上を使ってよい
- `transform`・`animate-*`を使う動きには、`motion-reduce:`の代替（動きを止める・opacityのみにする）か`motion-safe:`を付ける。動きがなくても内容が読める（初期状態で表示されている）ようにする
- 1要素に対するホバーの合図は1種類にする。カードを全て`hover:scale-*`で拡大させる、といった多用はしない
