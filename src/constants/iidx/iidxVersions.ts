/** IIDXバージョン一覧と最新バージョン定数 */
import type { IIDXVersion } from "@/types/iidx/version";

export const IIDX_VERSIONS = [
  "26",
  "27",
  "28",
  "29",
  "30",
  "31",
  "32",
  "33",
  "34",
  "INF",
] as const;

/** INFINITAS を表すバージョン値。INF限定曲（allSongs.isInfinitasOnly）はこのバージョンでのみ扱う */
export const INFINITAS_VERSION: IIDXVersion = "INF";

export const latestVersion: IIDXVersion = "34";

/**
 * 現行最新バージョンのリリース日（YYYY-MM-DD）。最新バージョンへ投入するCSVの最終プレー日時がこれより前のみの場合、旧バージョンCSVの誤投入として警告する基準にする。
 */
export const latestVersionReleaseDate = "2026-09-16";

/**
 * アリーナ関連データの参照先バージョン。公式サイトのデータが latestVersion に追いつくまでは、直近で実データが揃うバージョンを指定する。
 * 新バージョンの稼働直後は 1 つ前に留め、揃ったら値を更新する。
 */
export const arenaDataVersion: IIDXVersion = "34";
