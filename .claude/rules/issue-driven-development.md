---
paths:
  - ".github/**"
  - "docs/proposals/**"
  - "docs/decisions/**"
---

# Issue駆動開発の運用ルール

AI（issue-runner等のスキル）がissueを消化していく際の運用ルール。無人実行時の安全性確保や仕様追跡性のために、issue単体の実装規約とは別にここへ集約する（各SKILL.mdからはこのファイルを参照する。ルールの重複記載はしない）。

## マージ方式（直接merge / PR経由）

- すべての作業ブランチ（`fix/`・`refactor/`・`docs/`・`feat/`）は、**master へ直接マージしない**。まず `staging` へマージし、`staging` → `master` は別段階（後述）でまとめて行う
  - 理由: `master` への push が本番デプロイをトリガーする（`.github/workflows/ci.yml` の `deploy` ジョブ）。issueごとに逐次masterへマージするとデプロイが都度走ってしまうため、`staging` に一旦集約してからまとめてリリースする
- `fix/`・`refactor/`・`docs/`ブランチ（バグ修正・挙動不変のリファクタ・ドキュメント）は、検証通過後に直接 `staging` へff-only mergeしてよい
- `feat/`ブランチ（機能追加・仕様issue）は、実装が意図した仕様と一致しているかを人間がレビューできるよう、直接mergeせず必ず `staging` 宛のPRを作成する（`gh pr create --base staging`）。マージ・issueクローズはユーザーのレビュー後に行う
- 理由: バグ修正・軽微なリファクタは機械的検証（tsc/lint/test/build）で十分だが、機能追加・仕様issueは「意図通りに実装できているか」の判断が機械的検証だけでは担保できないため

## staging → master のリリースPR

- `staging` に取り込んだ変更をいつ `master` へ反映するか（＝いつ本番デプロイするか）はユーザーが決める。AIは複数epicが `staging` に溜まったからといって自発的に `staging` → `master` のPRを作成しない
- ユーザーから明示的な指示（「そろそろリリースして」「staging を master に上げて」等）を受けたときに、その時点の `staging` を対象に `master` 宛のPRを作成する
- PR本文には、そのリリースに含まれるepic/issueの一覧（番号・タイトル）を書き、レビューしやすくする

## PRの粒度（epic単位でまとめる）

- 親issue（epic）配下の複数subissueを消化する場合、**subissueごとにPRを分けず、epic単位で `staging` 宛の1本のPR**にまとめてよい（GitHub Actions の無料枠を消費するCIが各PR/pushで走るため、こまめなPRを避ける）。
- epic の PR 1本の中で、subissue ごとに複数コミット（作業粒度）を積む。構成は **epic 1つ = subissue n個 = コミット n×m 個**（subissue を個別の PR には分けない）。各コミットのメッセージに `Refs #<subissue>` / `Closes #<subissue>` を入れて、issueとcommitの紐付けは残す（`git-workflow.md`）。
- ブランチは epic の内容に合わせて1本切る（例: `docs/<epic-slug>`、`feat/<epic-slug>`）。PR本文に含まれるcommitとsubissue番号の対応表を書く。
- 単発issue（epicに属さない）は従来どおり1 issue = 1ブランチ = 1 PR（宛先は `staging`）。

## 親子issueの関連付けと粒度

- 複数issueを束ねる親issue（epic的な構造）を作る場合、親issue本文にタスクリスト形式（`- [ ] #123 タイトル`）でsubissueを列挙する。GitHubのTracked issues機能で関連が可視化される
- subissue側も本文末尾に「親issue: #親番号」を明記し、双方向にリンクする
- 粒度の基準（issueを起票する全スキル・全場面で共通）:
  1. 1 issueは原則1つの独立した問題を扱う。無関係な複数の指摘を1つのissueに詰め込まない
  2. 同一原因から派生する複数箇所（同じ anti-pattern が複数ファイルに散らばっている等）は1issueにまとめてよい。ただし本文に該当箇所を全て列挙する
  3. 逆に、1ファイルの中に無関係な複数の問題がある場合は分割する

## 仕様変更の記録

- 実装途中でissueに書かれた仕様が変わった場合（ユーザーへの質問への回答、AskUserQuestionでの設計判断等）、issue本文の該当箇所を直接更新する。コメント欄への追記だけで済ませない（本文が古いまま残ると、無人実行や別セッションでの再開時に古い仕様のまま実装される）
- 本文更新時は末尾の「更新履歴」セクション（無ければ追加する）に日付・変更点・理由を1行で追記する
- 決定記録（`docs/decisions/`）を伴うような大きな方針転換は、issue本文の更新に加えて `.claude/rules/spec-documentation.md` の運用に従う

## 機能要求issueの起票

- バグ・脆弱性・リファクタ以外（機能追加・仕様変更）のissueを起票するときは `.github/ISSUE_TEMPLATE/feature_spec.md` の項目構成（背景/要件/受け入れ基準/対応範囲外）に従う
- `codebase-audit`スキルが起票するバグ・脆弱性・リファクタ系issueは、従来通りスキル内の別テンプレを使う（変更なし）

## `spec-ready` ラベルと無人実行時の曖昧issue対応

- `spec-ready` ラベル: 仕様が確定していて、AIが疑問なく着手できると判断されたissueに付与する。issueの起票者（人間、または`codebase-audit`のようなissue起票スキル）が、実装方針が一意に決まる状態になった時点で付与する
- **無人実行**（`/loop`スキルや`schedule`スキル（cron）経由でissue-runner等の実装系スキルを起動する場合）の対象issueは、`spec-ready`ラベルが付いているものに限定する。ラベルが無いissueは無人実行のキューから除外する
- 無人実行中に、着手済みのissue（`spec-ready`が付いていても実装を進める過程で曖昧さが判明した場合を含む）で実装方針が一意に決まらなくなった場合は、処理を停止せず次の対応を取る:
  1. issueにコメントで疑問点・不明点を具体的に残す
  2. そのissueへの着手を中断し、`spec-ready`ラベルを外す（再度人間が仕様を確定させてから無人実行の対象に戻す）
  3. 次のissueへ進む（全体の処理は止めない）
- **対話セッション**（ユーザーが応答できる状態でのissue-runner等の通常実行）では、従来通り曖昧issueで処理を停止しユーザーに確認する。無人実行時の上記フローは、あくまで応答者不在時の代替措置であり、対話セッションでの確認を代替するものではない

## 受け入れ基準の確認

- issue本文に受け入れ基準（チェックリスト等）が書かれている場合、実装完了前に1項目ずつ満たしているか確認する。tsc/lint/test/buildの機械的検証が通っただけでは「仕様を満たした」ことにはならない
- 満たしていない項目があれば実装に戻る。満たしているかの判断が曖昧な場合は、曖昧issueと同様に扱う（対話セッションでは停止して確認、無人実行時は上記フローに従う）
- issue本文に受け入れ基準の記載が無い場合は、この確認手順自体をスキップしてよい（記載を必須化する運用は別途検討中）
