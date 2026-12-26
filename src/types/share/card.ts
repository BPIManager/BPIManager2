import type { RadarGrowthCategoryEntry } from "@/types/logs/radarGrowth";
import type { TopPeriod } from "@/types/share/totalBpi";

/** シェアカードに描く 1 曲 */
export interface ShareCardSong {
  title: string;
  /** `☆12 ANOTHER` 等。1 曲のカードで曲名の下に出す */
  chart: string;
  exScore: number;
  /** 理論値（ノーツ数の 2 倍） */
  maxScore: number;
  /** 今作の前の記録との差。初めての記録なら null */
  exDiff: number | null;
  /** 他のバージョンも含めた、更新前の自己歴代ベストとの差。過去のスコアが無ければ null */
  bestDiff: number | null;
  bpi: number;
  prevBpi: number | null;
  clearState: string | null;
}

export type ShareCardKind = "day" | "song";
/** long は曲を多く載せる縦長。まとめだけにあり、レーダーは載せない */
export type ShareCardShape = "wide" | "tall" | "long";
export type ShareCardFixedShape = Exclude<ShareCardShape, "long">;
/** まとめに載せる曲の選び方。top は BPI が高い順、growth は伸びた順 */
export type ShareCardOrder = "top" | "growth";

/** day・song は描き起こしたカード、screen は今の画面を写した画像 */
export type ShareTab = ShareCardKind | "screen";
export type ScreenTarget = "summary" | "ranking" | "list";

/** シェアの画面で選んだ内容 */
export interface ShareSettings {
  tab: ShareTab;
  order: ShareCardOrder;
  shape: ShareCardShape;
  showRadar: boolean;
  showName: boolean;
  /** 総合BPIの画像に載せる曲の期間 */
  topPeriod: TopPeriod;
  target: ScreenTarget;
}

export interface ShareCardLabels {
  totalBpi: string;
  rank: string;
  rankUnit: string;
  /** 「12曲を更新、うち新規2曲」 */
  updated: string;
  newRecord: string;
  /** 今作の前の記録との差・歴代ベストとの差の見出し */
  current: string;
  best: string;
  prev: string;
  /** 曲の並びの見出し */
  songs: string;
  radar: string;
  exScore: string;
  songBpi: string;
}

export interface ShareCardInput {
  /** 更新した日・週・月の表示 */
  period: string;
  /** null なら名前を出さない */
  userName: string | null;
  totalBpi: number;
  /** 前回の記録が無ければ null（変動を出さない） */
  prevTotalBpi: number | null;
  rank: number;
  prevRank: number | null;
  songs: ShareCardSong[];
  order: ShareCardOrder;
  /** 1 曲のカードで描く曲の位置 */
  songIndex: number;
  /** レーダーの更新前と更新後。載せないとき・取得前・取得できないときは null */
  radar: RadarGrowthCategoryEntry[] | null;
  labels: ShareCardLabels;
}
