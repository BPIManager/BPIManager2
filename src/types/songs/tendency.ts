/** 実力から見込まれるスコア */
export interface PredictedScore {
  exScore: number;
  /** だいたい 7 割の曲が入る幅 */
  low: number;
  high: number;
  /** 幅の 2 倍上。得意を伸ばすときの目標 */
  top: number;
  bpi: number | null;
}

/** 楽曲一覧の行に出す、要素の強さと予想スコア */
export interface SongTendency {
  /** 要素の名前 */
  label: string;
  /** 棒の長さ（0〜1）。その要素の曲としての重みが最も大きい曲を 1 とする */
  ratio: number;
  predicted: PredictedScore | null;
}
