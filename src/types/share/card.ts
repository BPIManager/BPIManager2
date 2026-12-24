/** シェアカードに描く 1 曲 */
export interface ShareCardSong {
  title: string;
  /** `☆12 ANOTHER` 等。1 曲のカードで曲名の下に出す */
  chart: string;
  exScore: number;
  /** 前の記録との差。初めての記録なら null */
  exDiff: number | null;
  bpi: number;
  prevBpi: number | null;
  clearState: string | null;
}

export type ShareCardKind = "day" | "song";
export type ShareCardShape = "wide" | "tall";

export interface ShareCardLabels {
  totalBpi: string;
  growth: string;
  /** 「12曲を更新、うち新規2曲」 */
  updated: string;
  newRecord: string;
  exScore: string;
  songBpi: string;
}

export interface ShareCardInput {
  /** 更新した日・週・月の表示 */
  period: string;
  /** null なら名前を出さない */
  userName: string | null;
  totalBpi: number;
  /** 前回の記録が無ければ null（伸びを出さない） */
  bpiDiff: number | null;
  songs: ShareCardSong[];
  /** 1 曲のカードで描く曲の位置 */
  songIndex: number;
  labels: ShareCardLabels;
}
