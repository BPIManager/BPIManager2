-- スコアの予想に使う、譜面ごとの量（連皿の割合・打鍵の密度）。週1回のcron（updateChartElements）が chartElements と一緒に書く。
-- 空の間は、今までどおり要素だけで予想する。
CREATE TABLE IF NOT EXISTS `chartFeatures` (
  `songId` int(11) NOT NULL COMMENT 'allSongs.songId',
  `scratchRun` float NOT NULL COMMENT '全ノーツに対する連皿（間隔250ms未満）の割合',
  `scratchRunFast` float NOT NULL COMMENT '全ノーツに対する速い連皿（間隔170ms未満）の割合',
  `densityTop` float NOT NULL COMMENT '1秒ごとの鍵盤の数の、上位5%の値',
  `densityMid` float NOT NULL COMMENT '1秒ごとの鍵盤の数の、中央値',
  `detectVersion` int(11) NOT NULL COMMENT '検出の版（@bpim/chart-detect の DETECT_VERSION）',
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`songId`),
  CONSTRAINT `fk_chartFeatures_allSongs` FOREIGN KEY (`songId`) REFERENCES `allSongs` (`songId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
