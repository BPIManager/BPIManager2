# カードと角丸（`rounded-*`）

目次と要点は `.claude/rules/design-guidelines.md`。

## カードと角丸（`rounded-*`）

### カードの中にカードを置かない

- ボーダー＋背景（`border bg-bpim-surface`等）を持つカード/パネルの内側に、さらにボーダー＋背景を持つカードを置かない。内側のまとまりは、背景のtint（`bg-bpim-surface-2`等）のみ・区切り線のみ・余白のみのいずれかで表す
- 例外: モーダル/ドロワー（オーバーレイ）の中のカードは、オーバーレイ自体がページとは別の面なので置いてよい。入力・バッジ・ボタンのようなコントロールはカード扱いしない

### 最上位のカードは `DashCard`

- ページ直下のカードは `ui/complex/layout/dash-card/dash-card.tsx` の `DashCard` で描き、`rounded-* border bg-bpim-surface` を手書きしない。余白は `padding`（none / sm / md / default / lg / xl。既定は `p-5`）、中身の間隔は `gap` で選び、`className` には書かない

### 角丸の目安

| クラス | 用途 |
| --- | --- |
| `rounded-full` | アバター、ステータスチップ、丸いアイコンバッジ、ピル型ボタン |
| `rounded-xl` | 最上位のカード・パネル（`DashCard`）、カードの内側にある背景tintのみのブロック（`StatTile` 等）、モーダル/ドロワーのコンテンツ |
| `rounded-lg` | 通常のボタン・入力・小さめのリスト行・カード内の小ブロック |
| `rounded-md` | タブ/フィルタバー内の個々のボタンのような、密なコントロール内部の要素 |
| `rounded-sm` | ごく小さい要素、密なUI内の細部 |

外側より内側のほうが角丸が大きくならないようにする（ネストするほど`rounded-*`は同じか小さくする）。
