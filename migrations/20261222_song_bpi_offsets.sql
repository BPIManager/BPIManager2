-- 曲ごとの単曲BPIの出やすさ（本人の平均との差の、全員の平均）。得意・苦手の判定で単曲BPIから引く。
-- 毎日のcron（updateSongBpiOffsets）とサーバー起動時に作り直す。空の間は引かずに判定する。
CREATE TABLE IF NOT EXISTS `songBpiOffsets` (
  `songId` int(11) NOT NULL,
  `bpiOffset` decimal(5,2) NOT NULL COMMENT '正なら、だれでも単曲BPIが高く出やすい曲',
  `players` int(11) NOT NULL COMMENT '集計に使った人数（今作と前作の延べ）',
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`songId`),
  CONSTRAINT `fk_sbo_songId` FOREIGN KEY (`songId`) REFERENCES `songs` (`songId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
