-- 推奨オプションに S-RANDOM を加え、高評価できるようにする。値の追加だけなので、今ある高評価はそのまま残る。
ALTER TABLE `songOptionVotes`
  MODIFY COLUMN `option` enum('正規','MIRROR','R-RANDOM','RANDOM','S-RANDOM') NOT NULL;
