# Hallmark Floor との関係・実データのみを載せる

目次と要点は `.claude/rules/design-guidelines.md`。

## Hallmark Floor との関係

本規約は、デザインスキル Hallmark（`~/.agents/skills/hallmark`）の **Floor（全出力に課される不可侵のルール）のうちアプリ UI に適用できるもの**を取り込んでいる。Hallmark 自体の起動条件（新規ページの設計時のみ。既存デザインの修正では呼ばない）は変えない。

- **取り込む**: 色・フォントはトークン経由 / `transition-all` と寸法アニメーションの禁止 / ラベルを大文字・トラッキング付きにしない / カードの中にカードを置かない / 紫→青グラデ・グラデ文字・ぼかしオーブ・絵文字アイコンの禁止 / `:focus-visible` と `prefers-reduced-motion` の担保 / 架空の実績・ユーザーの声を載せない（以降の各節）
- **取り込まない（Hallmark 側のルールはマーケティング／LP 向けで、アプリ画面に合わない）**: CSS 1 行目のスタンプ、`tokens.css`/`base.css` の新設（色トークンは`globals.css`に一元化済み）、「1 画面 80 語」「ヒーローは見出し 1 本と 1 文」、本文 16px 以上（アプリは情報密度のため`text-xs`/`text-sm`中心）、`sloplint --render` の必須化
- **機械チェック**: `node ~/.agents/skills/hallmark/scripts/sloplint.mjs src/components src/pages src/styles --scope app`（`--json`で集計）。`--scope app`で見るのは Floor の FAIL。Hallmark の stamp(20)・pure #fff(7b)・overflow-x(34) 等のページ単位ゲートはアプリでは対象外として読み飛ばす（アプリは`html`/`body`ではなく内側の`overflow-y-auto`コンテナでスクロールするため、`html, body { overflow-x: hidden }`でも`position: sticky`は壊れない。実機で確認済み）
- **適用範囲**: 新規・変更したコードは本規約に従う。既存の違反は触るついでに直し、一括移行は別途 issue で扱う

## 実データのみを載せる

- 実績数・ユーザーの声・ロゴ等を架空で載せない。ログイン前のショーケース用モック（`LoginPageBody/ShowcaseSection/mocks/`）のように、見た目の説明のためのダミーは、実ユーザーのデータと誤認されない内容・表示にする
