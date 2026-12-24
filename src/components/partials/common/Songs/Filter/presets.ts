import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { TENDENCY_LEVEL } from "@/constants/iidx/songElements";
import { ALL_DIFFICULTIES, ALL_LEVELS } from "@/constants/iidx/songLevels";

interface SongFilterFeatures {
  /** 表示バージョンの切り替え */
  versionSelect?: boolean;
  /** 相手のいる比較の一覧。ライバル系のソートと、双方のプレイ状態の絞り込みを出す */
  rivals?: boolean;
  /** 自分の別バージョンとの比較 */
  selfCompare?: boolean;
  /** 比較対象に「自己歴代」（更新前時点の全バージョン自己ベスト）を加える */
  selfBestCompare?: boolean;
  /** 比較対象との EX 差（プラス・マイナス）で絞り込む */
  compareResult?: boolean;
  /** 自己歴代を出したバージョンで絞り込む（比較対象が自己歴代のときだけ意味を持つ） */
  bestVersion?: boolean;
  /** 詳細フィルターに「プレイ状態」がある（バッジの件数に含める） */
  playState?: boolean;
  scoreRateSort?: boolean;
  /** 「次の目標まで」のソート */
  nextTargetSort?: boolean;
  /** 目標までの距離などのソート（一覧の曲に `goal` があるとき） */
  goalSort?: boolean;
  /** 伸びしろ・要素の強さのソート（一覧の曲に `tendency` があるとき） */
  tendencySort?: boolean;
  /** LEVEL の選択肢（1 つなら出さない） */
  levelItems: number[];
  difficultyItems: string[];
  excludeSortKeys?: string[];
}

const BPI_SONGS = { levelItems: [11, 12], difficultyItems: IIDX_DIFFICULTIES };
const ALL_SONGS = { levelItems: ALL_LEVELS, difficultyItems: ALL_DIFFICULTIES };

const SCORE_LIST = {
  ...BPI_SONGS,
  versionSelect: true,
  selfCompare: true,
  playState: true,
  scoreRateSort: true,
  nextTargetSort: true,
};
const RIVALS = { ...BPI_SONGS, versionSelect: true, rivals: true };

/** 絞り込みバーに出す項目を、一覧の用途ごとにまとめたもの */
export const SONG_FILTER_PRESETS = {
  scoreList: SCORE_LIST,
  // 目標の進捗と傾向は最新バージョンのスコアで測るため、表示バージョンは切り替えさせない
  goal: {
    ...SCORE_LIST,
    versionSelect: false,
    goalSort: true,
    // 目標スコアまでの差と紛らわしいため出さない
    nextTargetSort: false,
  },
  tendency: {
    ...SCORE_LIST,
    versionSelect: false,
    tendencySort: true,
    levelItems: [TENDENCY_LEVEL],
  },
  allSongs: { ...SCORE_LIST, ...ALL_SONGS, excludeSortKeys: ["bpi"] },
  updateLog: {
    ...BPI_SONGS,
    selfCompare: true,
    selfBestCompare: true,
    compareResult: true,
  },
  rivals: RIVALS,
  rivalsBestVersion: { ...RIVALS, bestVersion: true },
  rivalsTendency: {
    ...RIVALS,
    versionSelect: false,
    tendencySort: true,
    levelItems: [TENDENCY_LEVEL],
    // 予想スコアは自分の分しかないので、比較では予想に基づく並べ替えを出さない
    excludeSortKeys: ["tendencyGain", "tendencyPredictedBpi"],
  },
  topRankers: ALL_SONGS,
} satisfies Record<string, SongFilterFeatures>;

export type SongFilterPreset = keyof typeof SONG_FILTER_PRESETS;

export const songFilterFeaturesOf = (
  preset: SongFilterPreset,
): SongFilterFeatures => SONG_FILTER_PRESETS[preset];
