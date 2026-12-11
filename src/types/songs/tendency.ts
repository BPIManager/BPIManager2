/** 実力から見込まれるスコア */
export interface PredictedScore {
  exScore: number;
  /** だいたい 7 割の曲が入る幅 */
  low: number;
  high: number;
  bpi: number | null;
}

/** 楽曲一覧の行に出す、要素の強さと予想スコア */
export interface SongTendency {
  /** 要素の名前 */
  label: string;
  /** その要素が強い小節の割合（0〜1） */
  share: number;
  /** 棒の長さ（0〜1）。その要素が最も強い曲を 1 とする */
  ratio: number;
  predicted: PredictedScore | null;
}
