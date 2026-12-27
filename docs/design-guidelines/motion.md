# トランジション・アニメーション

目次と要点は `.claude/rules/design-guidelines.md`。

## トランジション・アニメーション（`transition-*`/`duration-*`）

- `transition-all`は使わない。変化するプロパティを名指しする: 色・背景色・ボーダー色なら`transition-colors`、`opacity`なら`transition-opacity`、`transform`なら`transition-transform`、複数なら`transition-[color,opacity]`のように列挙する
- `width`/`height`/`top`/`left`はアニメーションさせない（レイアウトを再計算して重くなる）。プログレスバー・グラフの棒のようなデータに応じた伸縮は、`transform: scaleX()`（`origin-left`）や`clip-path`で表現する
- durationは`duration-200`をデフォルトとする。shadcn/uiのオーバーレイ系プリミティブ（dialog/sheet/select/popover/dropdown/combobox）は`duration-100`に揃えられているため、それらに合わせて触る場合は`duration-100`のままにする。データに応じて伸縮する演出のみ`duration-500`以上を使ってよい
- `transform`・`animate-*`を使う動きには、`motion-reduce:`の代替（動きを止める・opacityのみにする）か`motion-safe:`を付ける。動きがなくても内容が読める（初期状態で表示されている）ようにする
- 1要素に対するホバーの合図は1種類にする。カードを全て`hover:scale-*`で拡大させる、といった多用はしない

## ばねの動き

データが変わったことを伝える動きは、少し行き過ぎて戻るばね（650ms）に揃える。CSS では `ease-spring`（`var(--ease-spring)`）、JS では `src/lib/motion` の `animateSpring` を使う。動きを減らす設定のときは `animateSpring` が何もしない。CSS では `motion-reduce:` を付ける。

- 棒は、軽く弾むばね（750ms）にする。CSS では `ease-boing`（`var(--ease-boing)`）、recharts の `Bar` には `BOING_CHART` を展開して渡す
- 並んだ要素は 45ms ずつ遅らせる。遅れは 8 個分までにして、下の要素を長く待たせない
- 値やグラフは「前の値から」動かす。絞り込みを変えて取り直す間は `useHeldData` で前の値を持ち、`DashCard` の `stale` で薄くして、まだ前の条件の値だと分かるようにする。読み込み中の骨組みに戻すのは最初の 1 回だけ
- 読み込み中の印は、4枚のタイルが順に、休まずめくれ続ける `TileLoader` に揃える。回るアイコン（`animate-spin`）は使わない。ページ全体は `PageLoader`、カードやタブの中は `SectionLoader`、ボタンや文字の横は `TileLoader` をそのまま置く（色は文字色に従う）
- サイトを開いた最初の1回は `SplashScreen`（もやの背景とタイル）。開いたあと、ヘッダーのロゴを左のバーから立ち上げる。動きを減らす設定では出さない
- グラフは画面に入ってから動かす。CSS の動きは `playWhenVisible` を ref に渡し、recharts は `WhenVisible` で包む
- 使う部品: 主役の数値は `RollingNumber`、選択中の背景は `SegmentedControl`（自動で滑る）、棒は `GrowBar`、一覧の行の棒は `RankReach`（`playWhenVisible` で、画面に入ってから伸びる）、カードの登場は `RiseIn`
- 塗った面の地で動かすのは `BpiTrail`・`LiveTrail`（総合BPIの推移）だけ。左から一度描いたあとは最後の点だけが脈打つ。飾りだけの動きは足さない
- 画像に写す要素（`useShareResult`）の中で transform を使って値を見せる部品には `data-capture-no-anim="keep"` を付け、写す間は動きだけを止める
