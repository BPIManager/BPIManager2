-- 目標（optimizeGoals）に名前を付けられるようにする。既存の目標はNULLのまま（表示側で自動名を補う）。
ALTER TABLE `optimizeGoals`
  ADD COLUMN `name` varchar(64) DEFAULT NULL COMMENT '目標の名前。作成時に自動で付け、ユーザーが変更できる。NULLは旧データ（表示側で補う）' AFTER `kind`;
