/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

CREATE DATABASE IF NOT EXISTS `beatmaniaBpi` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;
USE `beatmaniaBpi`;

CREATE TABLE IF NOT EXISTS `allScores` (
  `logId` bigint(20) NOT NULL AUTO_INCREMENT,
  `userId` varchar(128) NOT NULL,
  `songId` int(11) NOT NULL,
  `definitionId` int(11) DEFAULT NULL,
  `exScore` int(11) NOT NULL,
  `bpi` float DEFAULT NULL,
  `clearState` varchar(50) DEFAULT NULL,
  `missCount` int(11) DEFAULT NULL,
  `scoreClass` int(11) DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `lastPlayed` timestamp NOT NULL DEFAULT current_timestamp(),
  `version` varchar(50) NOT NULL,
  `batchId` varchar(100) DEFAULT NULL,
  `useOption` varchar(32) DEFAULT NULL,
  PRIMARY KEY (`logId`) USING BTREE,
  KEY `idx_fk_score_def` (`definitionId`) USING BTREE,
  KEY `idx_fk_scores_batchId` (`batchId`) USING BTREE,
  KEY `lastPlayed` (`lastPlayed`) USING BTREE,
  KEY `idx_scores_timeline_lookup` (`version`,`userId`,`lastPlayed` DESC) USING BTREE,
  KEY `idx_scores_song_version_user_log` (`songId`,`version`,`userId`,`logId` DESC) USING BTREE,
  KEY `idx_scores_version_user_song_log` (`version`,`userId`,`songId`,`logId` DESC) USING BTREE,
  KEY `idx_scores_with_winloss` (`userId`,`version`,`songId`,`logId` DESC,`exScore`) USING BTREE,
  KEY `idx_scores_lastPlayed_version` (`lastPlayed` DESC,`version`) USING BTREE,
  KEY `idx_scores_lookup_v2` (`userId`,`songId`,`version`,`exScore`,`logId`) USING BTREE,
  KEY `idx_allscores_user_song_lastplayed` (`userId`,`songId`,`lastPlayed` DESC),
  CONSTRAINT `fk_allScores_allSongs` FOREIGN KEY (`songId`) REFERENCES `allSongs` (`songId`) ON DELETE CASCADE,
  CONSTRAINT `fk_allScores_songDef` FOREIGN KEY (`definitionId`) REFERENCES `songDef` (`defId`),
  CONSTRAINT `fk_allScores_users` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=779630 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `allSongs` (
  `songId` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `notes` int(11) NOT NULL,
  `bpm` varchar(50) NOT NULL,
  `difficulty` varchar(24) NOT NULL,
  `difficultyLevel` int(11) NOT NULL,
  `textage` varchar(255) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `deletedAt` varchar(50) DEFAULT NULL COMMENT '楽曲が削除されたバージョンを指定(このバージョン以降では投入しない)',
  `releasedVersion` varchar(3) DEFAULT NULL,
  `isInfinitasOnly` tinyint(1) NOT NULL DEFAULT 0 COMMENT 'INFINITAS限定曲。INFバージョン以外の集計・一覧からは除外する',
  PRIMARY KEY (`songId`) USING BTREE,
  KEY `releasedVersion` (`releasedVersion`) USING BTREE,
  KEY `difficulty` (`difficulty`) USING BTREE,
  KEY `notes` (`notes`) USING BTREE,
  KEY `bpm` (`bpm`) USING BTREE,
  KEY `idx_lookup_notes` (`title`,`difficulty`,`notes`) USING BTREE,
  KEY `idx_level_difficulty` (`difficultyLevel`,`difficulty`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=5843 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `apiKeys` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `userId` varchar(128) NOT NULL,
  `key` varchar(128) NOT NULL,
  `keyLast4` varchar(4) DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `key` (`key`) USING BTREE,
  UNIQUE KEY `userId` (`userId`) USING BTREE,
  CONSTRAINT `fk_apikeys_userid` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=46 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `bkScores` (
  `logId` int(11) NOT NULL AUTO_INCREMENT,
  `userId` varchar(128) NOT NULL,
  `title` varchar(255) NOT NULL,
  `difficulty` varchar(20) NOT NULL,
  `difficultyLevel` int(11) DEFAULT NULL,
  `exScore` int(11) NOT NULL,
  `bpi` decimal(5,2) DEFAULT NULL,
  `clearState` int(11) DEFAULT NULL,
  `missCount` int(11) DEFAULT NULL,
  `version` varchar(10) DEFAULT NULL,
  `lastPlayed` datetime DEFAULT NULL,
  `createdAt` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`logId`),
  KEY `userId` (`userId`),
  KEY `version` (`version`),
  KEY `title` (`title`),
  KEY `idx_metrics` (`version`,`difficultyLevel`,`title`,`difficulty`,`userId`,`logId`,`exScore`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=13258714 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `bkUsers` (
  `userId` varchar(128) NOT NULL,
  `userName` varchar(255) NOT NULL,
  `arenarank` varchar(12) DEFAULT NULL,
  `currentTotalBpi` decimal(5,2) DEFAULT NULL,
  PRIMARY KEY (`userId`),
  KEY `arenarank` (`arenarank`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `discordLinks` (
  `discordUserId` varchar(64) NOT NULL,
  `userId` varchar(128) NOT NULL,
  `linkedAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`discordUserId`),
  UNIQUE KEY `userId` (`userId`),
  CONSTRAINT `fk_discordlinks_user` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `announcements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `body` text NOT NULL,
  `linkUrl` varchar(500) DEFAULT NULL,
  `publishedAt` datetime NOT NULL,
  `isPublished` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `publishedAt` (`publishedAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `announcementReads` (
  `userId` varchar(128) NOT NULL,
  `announcementId` int NOT NULL,
  `readAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`userId`,`announcementId`),
  CONSTRAINT `fk_announcementreads_user` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `fk_announcementreads_announcement` FOREIGN KEY (`announcementId`) REFERENCES `announcements` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `userEmailHashes` (
  `userId` varchar(128) NOT NULL,
  `emailHash` char(64) NOT NULL,
  `linkedAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`userId`),
  UNIQUE KEY `emailHash` (`emailHash`),
  CONSTRAINT `fk_useremailhashes_user` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `followInviteLinks` (
  `userId` varchar(128) NOT NULL,
  `token` varchar(64) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`userId`),
  UNIQUE KEY `token` (`token`),
  CONSTRAINT `fk_followinvitelinks_user` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 承認通知のみを扱う(却下は相手に通知しない。角が立つため)。follow/overtaken通知と
-- 同様、既読状態はnotifications.lastReadAtの全体既読基準に統一する(個別isReadは持たない。
-- この行自体は削除されない恒久ログのため、createdAt > lastReadAtでの絞り込みが機能する)。
CREATE TABLE IF NOT EXISTS `followApprovalNotifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `recipientId` varchar(128) NOT NULL COMMENT '通知の受信者(リクエスト送信者)',
  `actorId` varchar(128) NOT NULL COMMENT '承認したユーザー',
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_followapprovalnotifications_recipient_createdAt` (`recipientId`,`createdAt`),
  CONSTRAINT `fk_followapprovalnotifications_recipient` FOREIGN KEY (`recipientId`) REFERENCES `users` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `fk_followapprovalnotifications_actor` FOREIGN KEY (`actorId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 保留中のフォローリクエストのみを保持する(承認/却下されたリクエストは行ごと削除される。
-- 却下は通知しないため履歴も残さない。follows自体に「取り消し済み」行を置かないのと
-- 同じ設計)。
CREATE TABLE IF NOT EXISTS `followRequests` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `requesterId` varchar(128) NOT NULL,
  `targetUserId` varchar(128) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_followrequests_requester_target` (`requesterId`,`targetUserId`),
  KEY `idx_followrequests_target` (`targetUserId`),
  CONSTRAINT `fk_followrequests_requester` FOREIGN KEY (`requesterId`) REFERENCES `users` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `fk_followrequests_target` FOREIGN KEY (`targetUserId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- フォロー中ユーザーを分類する任意のリスト(#277)。1ユーザーが作成できる
-- リスト数に上限は設けない。isPublicは将来の第三者閲覧用に保持するが、
-- 現時点では本人のみがリスト・所属ユーザーを参照できる。
CREATE TABLE IF NOT EXISTS `followLists` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `userId` varchar(128) NOT NULL,
  `name` varchar(50) NOT NULL,
  `isPublic` tinyint(1) NOT NULL DEFAULT 0,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_followlists_userId` (`userId`),
  CONSTRAINT `fk_followlists_user` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- followListsへのユーザー所属(多対多)。1人のフォロー中ユーザーを複数の
-- リストに同時に所属させられる。
CREATE TABLE IF NOT EXISTS `followListMembers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `listId` int(11) NOT NULL,
  `followingId` varchar(128) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_followlistmembers_list_following` (`listId`,`followingId`),
  KEY `idx_followlistmembers_following` (`followingId`),
  CONSTRAINT `fk_followlistmembers_list` FOREIGN KEY (`listId`) REFERENCES `followLists` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_followlistmembers_following` FOREIGN KEY (`followingId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 比較(/analytics)で作った比較条件の保存。結果は保存せず、条件(AnalyticsTargetの配列, JSON文字列)のみを持つ。
CREATE TABLE IF NOT EXISTS `savedComparisons` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `userId` varchar(128) NOT NULL,
  `name` varchar(50) NOT NULL,
  `targets` text NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_savedcomparisons_userId` (`userId`),
  CONSTRAINT `fk_savedcomparisons_user` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ダッシュボードのランキングタブ(武器曲/伸びるかも/ライバル僅差/保存済み比較)の並び・表示設定。
-- 組み込みタブは tabKey、保存済み比較は savedComparisonId(削除時にCASCADEで消える)で識別する。
CREATE TABLE IF NOT EXISTS `dashboardRankingTabs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `userId` varchar(128) NOT NULL,
  `tabKey` varchar(16) DEFAULT NULL,
  `savedComparisonId` int(11) DEFAULT NULL,
  `sortOrder` int(11) NOT NULL DEFAULT 0,
  `visible` tinyint(1) NOT NULL DEFAULT 1,
  `targetIndex` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_dashboardrankingtabs_user_key` (`userId`,`tabKey`),
  UNIQUE KEY `idx_dashboardrankingtabs_saved` (`savedComparisonId`),
  CONSTRAINT `fk_dashboardrankingtabs_user` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `fk_dashboardrankingtabs_saved` FOREIGN KEY (`savedComparisonId`) REFERENCES `savedComparisons` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `follows` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `followerId` varchar(128) NOT NULL,
  `followingId` varchar(128) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_follower_following` (`followerId`,`followingId`),
  KEY `idx_following` (`followingId`),
  KEY `idx_following_follower` (`followingId`,`followerId`),
  CONSTRAINT `fk_follows_follower` FOREIGN KEY (`followerId`) REFERENCES `users` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `fk_follows_following` FOREIGN KEY (`followingId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=682 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `iidxTower` (
  `userId` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `playDate` date NOT NULL,
  `keyCount` int(10) unsigned NOT NULL DEFAULT 0,
  `scratchCount` int(10) unsigned NOT NULL DEFAULT 0,
  `updatedAt` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `version` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`userId`,`version`,`playDate`),
  KEY `idx_iidxTower_userId` (`userId`),
  KEY `idx_iidxTower_version_playDate` (`version`,`playDate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `logs` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `userId` varchar(128) NOT NULL,
  `totalBpi` float NOT NULL,
  `version` varchar(50) NOT NULL,
  `batchId` varchar(100) NOT NULL COMMENT '一括更新を識別するユニークなID',
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  -- バッチ時点のレーダー6カテゴリ値。総合BPIと同様に過去最高を下回らないようラチェット後の値を保存する（未算出は NULL）。
  `radarNotes` decimal(5,2) DEFAULT NULL,
  `radarChord` decimal(5,2) DEFAULT NULL,
  `radarPeak` decimal(5,2) DEFAULT NULL,
  `radarCharge` decimal(5,2) DEFAULT NULL,
  `radarScratch` decimal(5,2) DEFAULT NULL,
  `radarSoflan` decimal(5,2) DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_batchId_unique` (`batchId`),
  KEY `idx_user_version` (`userId`,`version`) USING BTREE,
  KEY `createdAt` (`createdAt`),
  CONSTRAINT `fk_log_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=254009 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
  `userId` varchar(128) NOT NULL,
  `lastReadAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`userId`),
  CONSTRAINT `fk_notifications_user_id` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `optimizeGoals` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `reportId` varchar(36) NOT NULL COMMENT '一意のUUID',
  `userId` varchar(128) NOT NULL,
  `targetBpi` float DEFAULT NULL COMMENT '検索性のための目標BPI（任意）',
  `kind` varchar(10) NOT NULL DEFAULT 'auto' COMMENT '自動生成プラン(auto)かユーザーが曲・目標を選ぶカスタム目標(custom)か',
  `name` varchar(64) DEFAULT NULL COMMENT '目標の名前。作成時に自動で付け、ユーザーが変更できる。NULLは旧データ（表示側で補う）',
  `currentTotalBpi` float NOT NULL,
  `targetTotalBpi` float NOT NULL,
  `achievable` tinyint(1) NOT NULL,
  `alreadyAchieved` tinyint(1) NOT NULL,
  `totalSongCount` int(11) NOT NULL,
  `originalTargetTotalBpi` float DEFAULT NULL,
  `autoAdjustmentNote` varchar(255) DEFAULT NULL,
  `maxAchievableBpi` float DEFAULT NULL,
  `coldCategories` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'データが薄く推定を見送ったレーダーカテゴリ(ColdCategoryAdvisory[])のJSON' CHECK (`coldCategories` is null or json_valid(`coldCategories`)),
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_optimizeGoals_reportId_unique` (`reportId`),
  KEY `idx_optimizeGoals_userId_createdAt` (`userId`,`createdAt` DESC),
  CONSTRAINT `fk_optimizeGoals_users` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `optimizeGoalSteps` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `reportId` varchar(36) NOT NULL,
  `rank` int(11) NOT NULL,
  `songId` int(11) NOT NULL,
  `fromExScore` int(11) DEFAULT NULL,
  `toExScore` int(11) NOT NULL,
  `exScoreGap` int(11) NOT NULL,
  `bpiGain` float NOT NULL,
  `cumulativeTotalBpi` float NOT NULL,
  `isUnplayed` tinyint(1) NOT NULL,
  `radarCategory` varchar(20) DEFAULT NULL,
  `isRadarStrength` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_optimizeGoalSteps_reportId_rank_unique` (`reportId`,`rank`),
  KEY `idx_optimizeGoalSteps_songId` (`songId`),
  CONSTRAINT `fk_optimizeGoalSteps_reportId` FOREIGN KEY (`reportId`) REFERENCES `optimizeGoals` (`reportId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `scores` (
  `logId` bigint(20) NOT NULL AUTO_INCREMENT,
  `userId` varchar(128) NOT NULL,
  `songId` int(11) NOT NULL,
  `definitionId` int(11) NOT NULL,
  `exScore` int(11) NOT NULL,
  `bpi` float DEFAULT NULL,
  `clearState` varchar(50) DEFAULT NULL,
  `missCount` int(11) DEFAULT NULL,
  `scoreClass` int(11) DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `lastPlayed` timestamp NOT NULL DEFAULT current_timestamp(),
  `version` varchar(50) NOT NULL,
  `batchId` varchar(100) DEFAULT NULL,
  `useOption` varchar(32) DEFAULT NULL,
  PRIMARY KEY (`logId`) USING BTREE,
  KEY `fk_score_def` (`definitionId`),
  KEY `fk_scores_batchId` (`batchId`),
  KEY `lastPlayed` (`lastPlayed`),
  KEY `idx_scores_timeline_lookup` (`version`,`userId`,`lastPlayed` DESC),
  KEY `idx_scores_song_version_user_log` (`songId`,`version`,`userId`,`logId` DESC),
  KEY `idx_scores_version_user_song_log` (`version`,`userId`,`songId`,`logId` DESC),
  KEY `idx_scores_with_winloss` (`userId`,`version`,`songId`,`logId` DESC,`exScore`),
  KEY `idx_scores_lastPlayed_version` (`lastPlayed` DESC,`version`),
  KEY `idx_scores_lookup_v2` (`userId`,`songId`,`version`,`exScore`,`logId`),
  KEY `idx_scores_bpm_dist` (`userId`,`version`,`songId`,`logId`,`bpi`),
  KEY `idx_scores_user_song_logid` (`userId`,`songId`,`logId` DESC),
  KEY `idx_scores_user_version_played` (`userId`,`version`,`lastPlayed`,`logId`),
  CONSTRAINT `fk_score_def` FOREIGN KEY (`definitionId`) REFERENCES `songDef` (`defId`),
  CONSTRAINT `fk_score_song` FOREIGN KEY (`songId`) REFERENCES `songs` (`songId`) ON DELETE CASCADE,
  CONSTRAINT `fk_score_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `fk_scores_batchId` FOREIGN KEY (`batchId`) REFERENCES `logs` (`batchId`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3475030 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `songDef` (
  `defId` int(11) NOT NULL AUTO_INCREMENT,
  `songId` int(11) NOT NULL,
  `wrScore` int(11) NOT NULL,
  `kaidenAvg` int(11) NOT NULL,
  `coef` float DEFAULT -1,
  `mu` float DEFAULT NULL,
  `sigma` float DEFAULT NULL,
  `residualVar` float DEFAULT NULL,
  `isCurrent` tinyint(1) DEFAULT 0,
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`defId`),
  KEY `isCurrent` (`isCurrent`),
  KEY `updatedAt` (`updatedAt`),
  KEY `songId_difficulty` (`songId`),
  CONSTRAINT `fk_def_song` FOREIGN KEY (`songId`) REFERENCES `songs` (`songId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3748 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `songNotes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `songId` int(11) NOT NULL,
  `userId` varchar(128) NOT NULL,
  `body` text NOT NULL,
  `measure` smallint(5) unsigned DEFAULT NULL COMMENT '譜面の上の位置（小節番号）。譜面全体へのメモは NULL',
  `pos` smallint(5) unsigned DEFAULT NULL COMMENT '小節の中の位置（4/4 の 1 小節 = 128）',
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_song_notes_songId_createdAt` (`songId`,`createdAt` DESC),
  KEY `idx_song_notes_userId` (`userId`),
  CONSTRAINT `fk_song_notes_songId` FOREIGN KEY (`songId`) REFERENCES `songs` (`songId`) ON DELETE CASCADE,
  CONSTRAINT `fk_song_notes_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=83 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `songNoteUpvotes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `noteId` bigint(20) unsigned NOT NULL,
  `userId` varchar(128) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_note_upvote_unique` (`noteId`,`userId`),
  KEY `idx_upvote_userId` (`userId`),
  CONSTRAINT `fk_upvote_noteId` FOREIGN KEY (`noteId`) REFERENCES `songNotes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_upvote_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `chartElements` (
  `songId` int(11) NOT NULL COMMENT 'allSongs.songId',
  `element` varchar(16) NOT NULL COMMENT '要素のID（@bpim/chart-detect の ElementId）',
  `strength` float NOT NULL COMMENT '強い8小節の平均を☆12の譜面と比べた位置（0〜100）',
  `average` float NOT NULL COMMENT '全小節の平均を☆12の譜面と比べた位置（0〜100）',
  `share` float NOT NULL COMMENT '強い小節の割合（0〜1）',
  `scale` float NOT NULL DEFAULT 0 COMMENT '強い8小節の平均が☆12の譜面の上位10%の値の何倍か',
  `isMain` tinyint(1) NOT NULL COMMENT '譜面の主な要素か',
  `sections` json NOT NULL COMMENT '強い区間 [{from,to,strength}]（強い順）',
  `detectVersion` int(11) NOT NULL COMMENT '検出の版（@bpim/chart-detect の DETECT_VERSION）',
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`songId`,`element`),
  KEY `idx_element_strength` (`element`,`strength` DESC),
  CONSTRAINT `fk_chartElements_allSongs` FOREIGN KEY (`songId`) REFERENCES `allSongs` (`songId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

-- 中身は pnpm rebuild-song-patterns で作り直す。src/lib/db/domains/songPatterns/rebuild.ts が同じ定義の表を作って入れ替えるので、
-- 列を変えるときは両方直す。外部キーの名前は、作り直すたびに fk_songPatterns_songId_a と _b を入れ替える
CREATE TABLE IF NOT EXISTS `songPatterns` (
  `songId` int(11) NOT NULL,
  `pattern` varchar(10) NOT NULL,
  `score` double NOT NULL,
  `patternRank` smallint unsigned NOT NULL,
  `topRatio` double NOT NULL,
  `z` double NOT NULL,
  `focusRank1` smallint unsigned NULL COMMENT 'songPatternFocus の slot 1 の要素を重視したときの順位',
  `focusTopRatio1` double NULL,
  `focusRank2` smallint unsigned NULL,
  `focusTopRatio2` double NULL,
  `focusRank3` smallint unsigned NULL,
  `focusTopRatio3` double NULL,
  PRIMARY KEY (`songId`,`pattern`),
  KEY `idx_pattern_score` (`pattern`,`score` DESC),
  KEY `idx_pattern_topRatio` (`pattern`,`topRatio`,`z` DESC),
  KEY `idx_pattern_focusTopRatio1` (`pattern`,`focusTopRatio1`,`z` DESC),
  CONSTRAINT `fk_songPatterns_songId_a` FOREIGN KEY (`songId`) REFERENCES `songs` (`songId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 当たり譜面で重視できる要素（譜面の主な要素、最大 3 つ）。slot 1 がいちばん強い要素。songPatterns と一緒に作り直す
CREATE TABLE IF NOT EXISTS `songPatternFocus` (
  `songId` int(11) NOT NULL,
  `slot` tinyint unsigned NOT NULL,
  `element` varchar(16) NOT NULL COMMENT '要素のID（@bpim/chart-detect の ElementId）',
  `margin` double NOT NULL COMMENT '要素の強さが、系統の違う要素でいちばん強いものをどれだけ上回るか',
  PRIMARY KEY (`songId`,`slot`),
  CONSTRAINT `fk_songPatternFocus_songId_a` FOREIGN KEY (`songId`) REFERENCES `songs` (`songId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 正規・MIRROR・R-RANDOM の並びの点の内訳。songPatterns と一緒に作り直す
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

CREATE TABLE IF NOT EXISTS `songPatternVotes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `songId` int(11) NOT NULL,
  `pattern` varchar(10) NOT NULL,
  `userId` varchar(128) NOT NULL,
  `voteType` enum('upvote','downvote') NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_pattern_vote_unique` (`songId`,`pattern`,`userId`),
  KEY `idx_pattern_votes_songId_pattern` (`songId`,`pattern`),
  KEY `fk_pattern_votes_userId` (`userId`),
  CONSTRAINT `fk_pattern_votes_songId` FOREIGN KEY (`songId`) REFERENCES `songs` (`songId`) ON DELETE CASCADE,
  CONSTRAINT `fk_pattern_votes_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `songOptionVotes` (
  `songId` int(11) NOT NULL,
  `side` enum('1P','2P') NOT NULL COMMENT 'プレーサイド（正規と MIRROR はサイドで当たりが入れ替わる）',
  `option` enum('正規','MIRROR','R-RANDOM','RANDOM','S-RANDOM') NOT NULL,
  `userId` varchar(128) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`songId`,`side`,`option`,`userId`),
  KEY `fk_option_votes_userId` (`userId`),
  CONSTRAINT `fk_option_votes_songId` FOREIGN KEY (`songId`) REFERENCES `songs` (`songId`) ON DELETE CASCADE,
  CONSTRAINT `fk_option_votes_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='楽曲ごとのおすすめオプションへの高評価';

CREATE TABLE IF NOT EXISTS `songs` (
  `songId` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `notes` int(11) NOT NULL,
  `bpm` varchar(50) NOT NULL,
  `difficulty` varchar(24) NOT NULL,
  `difficultyLevel` int(11) NOT NULL,
  `textage` varchar(255) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `deletedAt` varchar(50) DEFAULT NULL COMMENT '楽曲が削除されたバージョンを指定(このバージョン以降では投入しない)',
  `releasedVersion` int(11) DEFAULT NULL,
  PRIMARY KEY (`songId`),
  KEY `releasedVersion` (`releasedVersion`),
  KEY `difficulty` (`difficulty`),
  KEY `notes` (`notes`),
  KEY `bpm` (`bpm`),
  KEY `idx_lookup_notes` (`title`,`difficulty`,`notes`),
  KEY `idx_level_difficulty` (`difficultyLevel`,`difficulty`)
) ENGINE=InnoDB AUTO_INCREMENT=1301 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `songBpiOffsets` (
  `songId` int(11) NOT NULL,
  `bpiOffset` decimal(5,2) NOT NULL COMMENT '正なら、だれでも単曲BPIが高く出やすい曲',
  `players` int(11) NOT NULL COMMENT '集計に使った人数（今作と前作の延べ）',
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`songId`),
  CONSTRAINT `fk_sbo_songId` FOREIGN KEY (`songId`) REFERENCES `songs` (`songId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `songRankingCache` (
  `userId` varchar(128) NOT NULL,
  `version` varchar(20) NOT NULL,
  `songId` int(11) NOT NULL,
  `rank` int(11) NOT NULL,
  `totalPlayers` int(11) NOT NULL,
  `updatedAt` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`userId`,`version`,`songId`),
  KEY `idx_src_version` (`version`),
  CONSTRAINT `fk_src_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `fk_src_songId` FOREIGN KEY (`songId`) REFERENCES `allSongs` (`songId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `topRankers` (
  `version` varchar(10) NOT NULL,
  `areaId` tinyint(3) unsigned NOT NULL COMMENT 'eagateのpref_id(0=全国, 1-47=都道府県, 48以降=海外)',
  `songId` int(11) NOT NULL COMMENT 'allSongs.songId',
  `iidxId` varchar(12) DEFAULT NULL COMMENT 'ハイフン無しのIIDX ID。1位のプレイヤーを特定できない場合はNULL',
  `djName` varchar(16) NOT NULL,
  `exScore` int(11) NOT NULL,
  PRIMARY KEY (`version`,`areaId`,`songId`),
  KEY `idx_topRankers_iidxId` (`iidxId`,`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `unmatchedImportSongs` (
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_nopad_bin NOT NULL COMMENT 'インポートCSV上の表記そのまま(大文字小文字・全半角・末尾の空白まで区別する)',
  `difficulty` varchar(24) NOT NULL,
  `hitCount` int(10) unsigned NOT NULL DEFAULT 1 COMMENT 'allSongsに該当が無かったインポートの回数',
  `firstSeenAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `lastSeenAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`title`,`difficulty`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `userRadarCache` (
  `userId` varchar(128) NOT NULL,
  `version` varchar(20) NOT NULL,
  `notes` decimal(5,2) DEFAULT -15.00,
  `chord` decimal(5,2) DEFAULT -15.00,
  `peak` decimal(5,2) DEFAULT -15.00,
  `charge` decimal(5,2) DEFAULT -15.00,
  `scratch` decimal(5,2) DEFAULT -15.00,
  `soflan` decimal(5,2) DEFAULT -15.00,
  `totalBpi` decimal(5,2) DEFAULT -15.00,
  `updatedAt` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`userId`,`version`),
  KEY `idx_totalBpi` (`totalBpi`),
  KEY `idx_notes` (`notes`),
  KEY `idx_chord` (`chord`),
  KEY `idx_peak` (`peak`),
  KEY `idx_charge` (`charge`),
  KEY `idx_scratch` (`scratch`),
  KEY `idx_soflan` (`soflan`),
  CONSTRAINT `fk_urc_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `userElementCache` (
  `userId` varchar(128) NOT NULL,
  `version` varchar(20) NOT NULL,
  `element` varchar(16) NOT NULL COMMENT '要素のID（@bpim/chart-detect の ElementId）。total は☆12全曲',
  `totalBpi` decimal(5,2) NOT NULL,
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`userId`,`version`,`element`),
  KEY `idx_version_element_bpi` (`version`,`element`,`totalBpi`),
  CONSTRAINT `fk_uec_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `userRoles` (
  `userId` varchar(128) NOT NULL,
  `role` enum('coffee','saba','iidx','developer','pro') NOT NULL,
  `description` varchar(255) DEFAULT '',
  `grantedAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`userId`),
  UNIQUE KEY `idx_user_role` (`userId`,`role`),
  CONSTRAINT `fk_userroles_user` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `users` (
  `userId` varchar(128) NOT NULL,
  `userName` varchar(50) NOT NULL,
  `profileText` text DEFAULT NULL,
  `profileImage` varchar(2048) DEFAULT NULL,
  `iidxId` varchar(12) DEFAULT NULL,
  `xId` varchar(20) DEFAULT NULL,
  `isPublic` int(11) NOT NULL,
  `optionStats` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` timestamp NULL DEFAULT NULL,
  `updatedAt` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`userId`),
  UNIQUE KEY `userName` (`userName`),
  KEY `isPublic` (`isPublic`),
  KEY `idx_users_public_id` (`userId`,`isPublic`),
  KEY `idx_users_createdAt` (`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `userStatusLogs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `userId` varchar(128) NOT NULL,
  `totalBpi` decimal(10,2) NOT NULL,
  `arenaRank` varchar(20) DEFAULT NULL,
  `version` varchar(10) NOT NULL,
  `batchId` varchar(255) DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_user_status_logs_createdAt` (`createdAt`),
  KEY `idx_usl_user_id_desc` (`userId`,`id` DESC),
  KEY `idx_usl_user_version_id_desc` (`userId`,`version`,`id` DESC),
  CONSTRAINT `userStatusLogs_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=255979 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `officialArenaStats` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `userId` varchar(128) NOT NULL,
  `version` varchar(10) NOT NULL,
  `area` varchar(50) DEFAULT NULL,
  `arenaClass` varchar(10) NOT NULL,
  `gradeSp` varchar(20) DEFAULT NULL,
  `gradeDp` varchar(20) DEFAULT NULL,
  `arenaRank` int(11) DEFAULT NULL,
  `wins` int(11) DEFAULT NULL,
  `a1continue` varchar(20) DEFAULT NULL,
  `fetchedAt` timestamp NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_oas_userId_version_fetchedAt` (`userId`,`version`,`fetchedAt` DESC),
  KEY `idx_oas_userId_version_id_desc` (`userId`,`version`,`id` DESC),
  CONSTRAINT `fk_oas_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `resultImages` (
  `id` char(36) NOT NULL,
  `userId` varchar(128) NOT NULL,
  `songId` int(11) DEFAULT NULL COMMENT '写っている譜面（allSongs.songId、任意）',
  `exScore` int(11) DEFAULT NULL COMMENT '写っている EX スコア（任意）',
  `caption` varchar(200) DEFAULT NULL,
  `r2Key` varchar(255) NOT NULL COMMENT 'R2 上の置き場所（gallery/{userId}/{id}.webp 等）',
  `contentType` varchar(32) NOT NULL,
  `bytes` int(11) NOT NULL,
  `width` int(11) NOT NULL,
  `height` int(11) NOT NULL,
  `status` enum('pending','ready') NOT NULL DEFAULT 'pending' COMMENT 'アップロードの完了を確かめたら ready',
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_result_images_user` (`userId`,`status`,`createdAt`),
  CONSTRAINT `fk_result_images_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='リザルトギャラリーの画像（本体は R2）';

CREATE TABLE IF NOT EXISTS `userProfileSettings` (
  `userId` varchar(128) NOT NULL,
  `headerBgType` varchar(16) DEFAULT NULL COMMENT 'ユーザーページ上部の背景の種類（color / gradient / image）',
  `headerBgValue` varchar(2048) DEFAULT NULL COMMENT '色（#rrggbb）・グラデーションのプリセットのキー・画像の URL',
  `links` text DEFAULT NULL COMMENT '外部リンク [{kind, value}] の JSON',
  `sections` text DEFAULT NULL COMMENT '概要ページのセクションの並びと表示 [{key, visible}] の JSON',
  `titleKey` varchar(16) DEFAULT NULL COMMENT '名前の横に出す称号（トロフィーの部門）',
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`userId`),
  CONSTRAINT `fk_ups_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `statsPrivacy` (
  `userId` varchar(128) NOT NULL,
  `showArenaClass` tinyint(1) NOT NULL DEFAULT 1,
  `showArenaRank` tinyint(1) NOT NULL DEFAULT 0,
  `showArea` tinyint(1) NOT NULL DEFAULT 0,
  `showGrade` tinyint(1) NOT NULL DEFAULT 0,
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`userId`),
  CONSTRAINT `fk_sp_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- MCPサーバー(/api/mcp)向けOAuth 2.0 (Authorization Code + PKCE + Dynamic Client Registration)用テーブル群
-- userId/clientSecretが設定されている場合はSettings画面から手動発行されたconfidential client(client_secret検証あり)、
-- 両方NULLの場合はDynamic Client Registrationで自動登録されたpublic client(PKCEのみ)
CREATE TABLE IF NOT EXISTS `oauthClients` (
  `clientId` varchar(64) NOT NULL,
  `userId` varchar(128) DEFAULT NULL,
  `clientName` varchar(255) DEFAULT NULL,
  `redirectUris` text NOT NULL,
  `clientSecret` varchar(128) DEFAULT NULL,
  `secretLast4` varchar(4) DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`clientId`) USING BTREE,
  UNIQUE KEY `idx_oauthclients_userId` (`userId`) USING BTREE,
  CONSTRAINT `fk_oauthclients_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `oauthAuthorizationCodes` (
  `code` varchar(128) NOT NULL,
  `userId` varchar(128) NOT NULL,
  `clientId` varchar(64) NOT NULL,
  `redirectUri` varchar(512) NOT NULL,
  `codeChallenge` varchar(128) NOT NULL,
  `codeChallengeMethod` varchar(16) NOT NULL DEFAULT 'S256',
  `expiresAt` timestamp NOT NULL,
  `consumedAt` timestamp NULL DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`code`) USING BTREE,
  KEY `idx_oauthcodes_expiresAt` (`expiresAt`) USING BTREE,
  CONSTRAINT `fk_oauthcodes_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `oauthAccessTokens` (
  `token` varchar(128) NOT NULL,
  `userId` varchar(128) NOT NULL,
  `clientId` varchar(64) NOT NULL,
  `expiresAt` timestamp NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`token`) USING BTREE,
  KEY `idx_oauthtokens_userId` (`userId`) USING BTREE,
  CONSTRAINT `fk_oauthtokens_userId` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
