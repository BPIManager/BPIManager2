-- songRankingCache の version 単位の DELETE / 集計（replaceForVersion 等）が全行スキャンにならないよう、version 先頭のインデックスを足す。
ALTER TABLE `songRankingCache`
  ADD KEY `idx_src_version` (`version`);
