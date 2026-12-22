-- 正規・MIRROR・R-RANDOM の並びの点の内訳。推奨オプションの一覧で、ほかのオプションとの差と理由を出すのに使う。
-- `pnpm rebuild-song-patterns` が songPatterns と一緒に作り直す。空の間は、差と理由を出さずに順位だけで並べる。
CREATE TABLE IF NOT EXISTS `songOptionBreakdowns` (
  `songId` int(11) NOT NULL,
  `pattern` varchar(10) NOT NULL COMMENT '1P の並び',
  `handStreak` float NOT NULL COMMENT '同じ手が続く分。以下すべて、RANDOM の平均的な並びとの EX スコアの差',
  `sameHandChord` float NOT NULL COMMENT '同時押しが片手にまとまる分',
  `scratchHand` float NOT NULL COMMENT '皿の手に鍵盤が来る分',
  `bssHand` float NOT NULL COMMENT 'BSS の間に皿の手に鍵盤が来る分',
  `chargeHand` float NOT NULL COMMENT 'CN を押さえる手に鍵盤が来る分',
  `trill67` float NOT NULL COMMENT '6・7 番の鍵盤の交互押しの分',
  PRIMARY KEY (`songId`,`pattern`),
  CONSTRAINT `fk_songOptionBreakdowns_songId_a` FOREIGN KEY (`songId`) REFERENCES `songs` (`songId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
