import { Score } from "@/types/db";
import type { IBpiBasicSongData } from "@/types/songs/bpi";
import type { GoalSongStep } from "@/types/songs/goal";
import type { PlayOption } from "@/types/songs/playOptions";
import type { SongTendency } from "@/types/songs/tendency";

export interface RivalScore {
  userId?: string | null;
  userName?: string | null;
  exScore: number | null;
  bpi: number | null;
  clearState: string | null;
  missCount: number | null;
  lastPlayed: Date | string | null;
  /** 自己歴代ベスト比較のとき、そのベストを出したIIDXバージョン */
  version?: string | null;
}

export interface SongWithScore
  extends Pick<
    IBpiBasicSongData,
    "notes" | "kaidenAvg" | "wrScore" | "coef" | "mu" | "sigma" | "residualVar"
  > {
  // 楽曲基本情報
  songId: number;
  title: string;
  bpm: string | null;
  difficulty: string;
  difficultyLevel: number;
  releasedVersion: number | null;

  // 自分のスコア詳細
  logId: number | null;
  exScore: number | null;
  /** BPI算出対象外の楽曲（全曲ページの☆10以下等）ではキー自体を省略する */
  bpi?: number | null;
  clearState: string | null;
  missCount: number | null;
  scoreAt: Date | string | null;
  /** ベストスコアの記録の使用オプション（RANDOM など）。未設定や、取得しない一覧では null/省略 */
  useOption?: string | null;

  radarTop?: string | null;

  /** 歴代県別タブ: 1位を獲得したエリア(eagateのpref_id)。通常のスコア一覧では未設定 */
  areaId?: number;

  rival?: RivalScore | null;

  /** 目標の詳細ページの一覧のみ。この曲の目標と進捗 */
  goal?: GoalSongStep;

  /** 傾向別の一覧のみ。要素の強さと予想スコア */
  tendency?: SongTendency;

  exDiff?: number;
  bpiDiff?: number;
  lastPlayedMax?: Date | string | null;

  djRankDisplay?: {
    current: string;
    next: string;
  };
  isRankUp?: boolean;
}

export interface SongWithRival extends SongWithScore {
  rival: RivalScore;
  /** 複数ターゲット比較時のみ。ターゲットごとの比較結果（先頭が`rival`/`exDiff`/`bpiDiff`と同じ） */
  targets?: TargetComparison[];
}

/** 1ターゲット分の比較結果（自分とのEX差・BPI差を含む） */
export interface TargetComparison {
  rival: RivalScore | null;
  exDiff?: number;
  bpiDiff?: number;
}

/** ライバル(比較ターゲット)に紐づくソートキー。複数ターゲット時は`<key>#<ターゲットindex>`で2件目以降を指す */
export type RivalSortKey =
  | "rivalBpi"
  | "rivalRate"
  | "exGap"
  | "bpiGap"
  | "rivalUpdated";

/** 目標の詳細ページの一覧でのみ使うソートキー */
export type GoalSortKey = "goalOrder" | "goalScoreGap" | "goalBpiGap";

/** 傾向別の一覧でのみ使うソートキー */
export type TendencySortKey = "tendencyGain" | "tendencyStrength" | "tendencyPredictedBpi";

export type SongForSort = SongWithScore;

export interface ScoreFilterCondition {
  id: string;
  metric: "scoreRate" | "djrank" | "bpi";
  /** "=" はDJRANKなら同ランク、スコアレート・BPIなら小数第2位までの一致 */
  operator: ">=" | "<=" | "=";
  value: string;
}

export interface FilterParamsFrontend {
  /** BPI対象の`IidxDifficulty`に加え、全曲ページ用の`AllDifficulties`（BEGINNER/NORMAL）も許容する */
  difficulties?: string[];
  levels?: number[];
  clearStates?: string[];
  versions?: number[];

  bpiMin?: number;
  bpiMax?: number;
  bpmMin?: number;
  bpmMax?: number;
  isSofran?: boolean;
  /** ソフラン曲（BPMが範囲表記）を除く */
  excludeSofran?: boolean;
  notesMin?: number;
  notesMax?: number;

  /** true: プレイ済のみ / false: 未プレイのみ / null: 両方 / undefined: 絞り込みなし */
  isMyPlayed?: boolean | null;
  isRivalPlayed?: boolean | null;

  search?: string;
  since?:
    | "today"
    | "yesterday"
    | "thisWeek"
    | "thisMonth"
    | "past7"
    | "past30"
    | string;
  until?: string | undefined;
  sortKey?:
    | "title"
    | "level"
    | "bpi"
    | "exScore"
    | "notes"
    | "bpm"
    | "updatedAt"
    | "version"
    | RivalSortKey
    | `${RivalSortKey}#${number}`
    | "myBpi"
    | "myRate"
    | "myUpdated"
    | "scoreRate"
    | "nextTargetGap"
    | GoalSortKey
    | TendencySortKey;
  sortOrder?: "asc" | "desc";
  compareVersion?: string;
  /** 比較対象とのEX差で絞り込む(プラスのみ/マイナスのみ)。比較対象が有効なときのみ意味を持つ */
  compareResult?: "plus" | "minus";
  /** 自己歴代ベスト比較で、ベストを出したバージョンが一致する譜面だけに絞り込む */
  bestVersion?: string;

  scoreFilters?: ScoreFilterCondition[];
  /** `either`: scoreFilters を自分またはライバルのどちらかが満たす譜面を出す（ライバル比較の一覧用） */
  scoreFilterScope?: "either";
  missCountMin?: number;
  missCountMax?: number;
  radarCategories?: string[];
  /** おすすめのオプション。どのサイドで見るかは usePlaySide の値で、URL には入れない */
  playOptions?: PlayOption[];
}

export type SongHistoryResponse = {
  [version: string]: Score[];
};
