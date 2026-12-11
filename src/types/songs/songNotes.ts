/** 譜面の上の位置 */
export interface SongNoteSpot {
  /** 小節番号 */
  measure: number;
  /** 小節の中の位置。4/4 の 1 小節 = 128 */
  pos: number;
}
