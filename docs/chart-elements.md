# 譜面の要素（chartElements）の生成手順

楽曲詳細の譜面・要素、検索と並べ替え、類似楽曲、練習曲、得意・苦手（eBPI）は、`@bpim/chart-detect` で解析した譜面の要素を使う。この文書は、その解析データを作る・更新する手順をまとめる。

## 保存するもの

| テーブル | 内容 | 作る処理 |
| --- | --- | --- |
| `chartElements` | 譜面ごと・要素ごとの強さ（`strength`・`average`・`share`・`isMain`・強い区間 `sections`）と、解析した版 `detectVersion` | 週 1 回の cron（`updateChartElements`）。手で動かすときは下の「解析できなかった譜面の一覧」のコマンド |
| `userElementCache` | ユーザーごと・要素ごとの eBPI（順位に使う） | 毎時 0 分の cron（`updateAllUserRadarCache`） |

- 対象は ☆10〜12 の全譜面（`PRACTICE_LEVELS`、`allSongs`）。songId は `allSongs` のもの
- 強さが 0 の要素は保存しない
- 譜面の中の小節ごとの値は保存しない。楽曲詳細ではブラウザで譜面を解析する

## 自動の更新（週 1 回）

`src/lib/cron/chartElements/` が毎週月曜 18:00（UTC）に動く。

1. まだ解析していない譜面と、古い `DETECT_VERSION` で解析した譜面を選ぶ
2. textage の譜面ページを読む。`TEXTAGE_CACHE_DIR` に保存済みならそれを使い、なければ textage から取って保存する
   - 新しく取るのは 1 回の実行あたり 50 ページまで、5 秒に 1 ページ
   - textage になかった（404）ページは `TEXTAGE_CACHE_DIR/_failed.json` に記録し、28 日間は取りに行かない
3. ノーツ数が楽曲マスタ（`allSongs.notes`）と合わない譜面は、別の譜面を読んでいるおそれがあるので保存しない
4. 解析できなかった譜面は、ログに `[ChartElements] skipped <songId> <曲名> [<難易度>]: <理由>` の形で 1 件ずつ出る

### TEXTAGE_CACHE_DIR

本番の `.env` に、デプロイで消えない場所（例: `<base>/shared/data/textage`）を指定する。指定がないとリリースのディレクトリ内の `.cache/textage` に保存され、デプロイのたびに消えて、毎週取り直すことになる。

## 解析できなかった譜面の一覧

解析していない譜面をすべて試して、理由を出力する。`0` は「textage へ新しく取りに行かない」の意味。

```sh
TEXTAGE_CACHE_DIR=<保存済みのページ> npx tsx -e "import('dotenv/config').then(() => import('@/lib/cron/chartElements')).then((m) => m.updateChartElements({ fetchLimit: 0 })).then(() => process.exit(0))"
```

出力は cron のログと同じ形（`[ChartElements] skipped <songId> <曲名> [<難易度>]: <理由>`）。解析できた譜面は、その場で `chartElements` に保存される。

主な理由:

| 理由 | 対応 |
| --- | --- |
| textage の URL がない | `allSongs.textage` を埋める（textage に譜面がない曲は対象外のまま） |
| ノーツ数が違う | 楽曲マスタか textage のどちらかが誤り。マスタを確かめる |
| 譜面ページを取れない | textage にページがない。URL を確かめる |
| 今回の取得上限に達した | 次の実行で取る |

## 判定の版（DETECT_VERSION）を上げるとき

`@bpim/chart-detect` の `DETECT_VERSION` が上がると、全譜面（約 2,570）が再解析の対象になる。本番の cron は週 50 ページしか取らないので、保存済みのページがなければ終わるまで何か月もかかる。そのため、手元で作ったデータを本番に入れる。

1. 手元で依存を上げる（`pnpm add @bpim/chart-detect@<新しい版>`）
2. 手元の DB で全譜面を解析し直す。ページは手元に保存済みのもの（`.cache/textage`）を使う

   ```sh
   TEXTAGE_CACHE_DIR=.cache/textage npx tsx -e "import('dotenv/config').then(() => import('@/lib/cron/chartElements')).then((m) => m.updateChartElements({ fetchLimit: 0 })).then(() => process.exit(0))"
   ```

   出力された除外の一覧を確かめる（前の版より増えていないか）
3. 手元の `chartElements` を書き出す

   ```sh
   mysqldump --no-create-info --skip-triggers <DB> chartElements > chartElements.sql
   ```

4. 新しい版をデプロイしてから、本番で入れ替える。先に、手元と本番の `allSongs` で songId と曲名・難易度の組が一致していることを確かめる（一致しない譜面があれば、その行は入れない）

   ```sql
   START TRANSACTION;
   DELETE FROM chartElements;
   SOURCE chartElements.sql;
   COMMIT;
   ```

5. 次の毎時 0 分の集計で `userElementCache`（eBPI の順位）が新しい要素で作り直される

デプロイから入れ替えまでの間に週 1 回の cron が動くと、新しい版で少しずつ解析を始めるが、入れ替え後は全譜面が新しい版になるので問題ない。

## 楽曲属性（songAttributes）

検索・並べ替え・類似楽曲・楽曲詳細は、`songAttributes` ではなく `chartElements` を使う。`songAttributes` を参照するコードはない。本番の `songAttributes` は戻すときのために残している。2027-01 中旬まで問題がなければ、バックアップを取ってから削除する（#739）。

```sh
mysqldump <DB> songAttributes > songAttributes-backup.sql
```

```sql
DROP TABLE songAttributes;
```
