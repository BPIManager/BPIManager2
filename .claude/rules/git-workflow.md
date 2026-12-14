# Git運用

- 作業ブランチのマージ先は `master` ではなく `staging`。`staging` → `master` のリリースPRはユーザーの明示的な指示があったときのみ作成する（本番デプロイは `master` への push でのみ走るため、都度masterへ反映すると毎回デプロイが発生してしまう）。詳細は `issue-driven-development.md` の「マージ方式」「staging → master のリリースPR」を参照
- GitHub issueに紐づく作業は、**単発issueなら1 issue = 1 PR（1 ブランチ）**とする。epic の場合は epic 1つ = 1 PR で、配下の subissue はその PR 内のコミット群として扱う（`issue-driven-development.md`の「PRの粒度」）。PR内のコミットは作業の粒度（移動・参照更新・テスト修正など）で分けてよい（1 PRを1 commitに束ねない）。複数issueにまたがる変更を1つのcommitにまとめない
- issueの有無にかかわらず、コミット前に変更を目的・問題ごとに分類し、独立した変更は別々のコミットにする。1つの修正に必要な実装とテストは同じコミットに含めてよい
- 各コミットの前に `git diff --cached` でステージ済みの内容を確認し、意図しない変更や別目的の変更が混ざっていないことを確かめる
- コミットメッセージ本文に `Refs #<issue番号>`（作業中）または `Closes #<issue番号>`（そのcommitで完了する場合）を含め、GitHub上でissueとcommitが自動的に紐づくようにする
- `git add` で意図しないファイルまで巻き込まないよう、対象issueに関係するファイルだけを明示的に指定してstageする（`git add -A`/`git add .` は使わない）
- issueをcloseするのは、対応するcommitが作成され、GitHub上でissueとの関連付け(コミットメッセージ内の `#<issue番号>` 参照)が確認できてから
