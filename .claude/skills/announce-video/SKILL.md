---
name: announce-video
description: >
  BPIM2 の新機能・アップデートを告知する動画（X などに投稿する用）を、決まったレイアウトと
  アニメーションで作るスキル。dev server の画面を Playwright で録画し、1920x1080 の動画に合成する。
  「告知動画を作って」「X に投稿する動画」「紹介動画」と言うか、/announce-video で起動。
---

BPIM2 の告知動画は、`D:\GitHub\bpim2-announce-video\BPIM2_譜面傾向アップデート.mp4` と同じ見た目で作る。
レイアウト・色・動きは `scripts/template.html` に固定してあるので、毎回作るのは**録画の台本だけ**。

## 見た目（template.html に実装済み。変えない）

- 1920x1080・30fps・H.264、音声なし。背景 `#f0f1f4`、文字は Noto Sans JP
- 左上（top レイアウトでは右上）に BPIM2 のロゴ（favicon の棒 4 本 + 「BPIM2」）
- レイアウトは 4 種類
  - `summary`: 左に見出し（72px）、右に改善点の番号付き一覧（4 行くらい、見出し＋説明）。画面なしで、一覧は 1 行ずつ出す。
    冒頭の場面に使い、`rec.prepend({ layout: "summary", title, sub, items: [{ title, desc }], duration })` で足す
  - `side`: 左に見出し（88px・2 行まで）・本文（40px）・注記（28px、※）、右 729x1080 に端末の画面
  - `top`: 上の帯に見出し（80px・1 行）と本文（1 行）、下 1920x817 に PC の横長画面（譜面全体を見せたいとき）
  - `end`: 締め。「さっそく使ってみてください」・URL（青）・一言
- 場面の切り替えはカット。入りだけ、画面 → 見出し → 本文 → 注記の順に 0.05〜0.1 秒ずつずらしてフェードイン
  （画面は右から 32px、文字は下から 16px）。最初の場面だけは 1 枚目から全部出ている
- 押す操作は、押した場所に白縁の灰色の丸を出してから押す（`tap()`）

## 手順

1. **録画用の dev server を用意する。** 告知する機能が入ったブランチで動いているものを使う。
   作業中の worktree が他のセッションで書き換え中なら、そのコミットで別の worktree を切って
   （`git worktree add --detach <dir> <commit>`、`.env` をコピー、`pnpm install`）別ポートで起動する
2. **依存を入れる**（初回だけ）: `scripts/` で `npm install`（playwright-core と ffmpeg-static。node_modules は gitignore 済み）。
   ブラウザは `CHROME_PATH` → `%LOCALAPPDATA%\ms-playwright\chromium-*` → 端末の Chrome の順に探す
3. **台本を書く。** `examples/lane-ticket.mjs` を写して、スクラッチパッドに置く（リポジトリには例以外の台本を置かない）
   - `launch("phone")`（side 用、412x610・DPR 2）か `launch("desktop")`（top 用、1280x545・DPR 1.5）
   - 録画前に: 言語モーダルの「日本語」を押す、`bpim2-play-side` など見た目に効く localStorage を揃える、
     重い API は先に叩いて温めておく（録画中に読み込み待ちを映さない）
   - `const rec = record(page, outDir)` → 場面ごとに `rec.scene({ layout, title, sub, note, badge })` → 操作 → `rec.finish({ title, url, note })`
   - 別の曲・別のページへ移るときは、読み込みを映さないよう `ctx.newPage()` で先に開いてスクロールまで済ませ、
     `await rec.use(page2)` で撮るページを切り替える（例の冥がこれ）
   - 1 曲の中で既定の状態と選び直しを見せるなど、機能の違いが出る曲を選ぶ（ユーザーに曲の指定があればそれに従う）
   - 1 場面 3〜6 秒。場面を始めてから 0.5〜1 秒置いてから操作する（文字が出終わってから画面が動くように）
4. **録画**: `node <台本> <outDir> <baseUrl>` → `<outDir>/scenes.json` と `frames/` ができる
5. **合成**: `node scripts/compose.mjs <outDir>/scenes.json <out.mp4>`（30 秒で 40 秒ほど）
6. **確認**: ffmpeg で 2 秒おきのコンタクトシート（`fps=1/2,scale=640:-1,tile=4x4`）を作って目で見る。
   文字の折り返し・押す場所の丸・場面の頭で画面が切れていないかを見る
7. 出来た動画を `C:\Users\admin\Videos\` にコピーして渡す

## 文言の書き方

- 冒頭は `summary`: 見出しで何を改善したかを言い切り（例「ランダムレーンチケット当たり検索を改善しました」）、
  本文は「BPIM2 アップデートのお知らせ」、右の一覧で改善点をまとめる。そのあと改善点ごとの場面（side / top）へ
- 曲名は略さず正式名称で書く（例: AIR RAID FROM THA UNDAGROUND [L]。「エアレ」などの略称は使わない）
- 見出しは 2 行まで、1 行 11 文字くらいまで（side）。改行は `\n` で自分で入れる
- 本文は 2 行まで。注記は補足だけ（※ で始める）。新しい機能で様子見のものは `badge: "beta"`
- 締めは `title: "さっそく使ってみてください"`, `url: "bpi2.poyashi.me"` と、どこから使えるかの一言
- 画面の説明文（UI のラベルの読み上げ）は書かない。何がうれしいかを書く

## 注意

- ログインしていない状態で撮る（個人の情報を映さない）。ローカル DB の投票数などは 0 のまま映ってよい
- `scenes.json` の場面は自己完結（画面のフレームのパスと時刻を持つ）なので、phone と desktop を別々に録って
  `scenes` 配列をつなげば、side と top を混ぜた動画にできる
