/** レーンの配置の特定結果 */
export type LaneMapping = {
  /** 画面の鍵盤 1〜7 に来る、譜面のレーン（perm[0] が画面の 1 番）。曲を通して同じ配置のとき */
  perm: number[];
  /** 譜面のノーツのうち、perm どおりに画面に現れた割合 */
  match: number;
  /** 配置が曲の途中で変わる（S-RANDOM など）とき、ノーツごとの画面のレーン（通し番号 - 1 で引く。不明は null） */
  noteLanes: (number | null)[] | null;
  /** ノーツが上の帯に入ってから判定表が増えるまでの、譜面の位置の差（1 拍 = 32） */
  leadA: number;
  /** 下の帯の同じ値 */
  leadB: number;
  /** ノーツが判定ラインに届く譜面の位置は、ノーツの位置からこれだけ前（表示の遅れなど。ほぼ 0） */
  judgeLead: number;
  /** 流れる速さ（1080p の px / 譜面の位置 1）。ノーツの流れる速さは BPM に比例するので、位置あたりで一定 */
  pxPerPos: number;
  /** 判定ラインの高さ（基準の座標） */
  judgeLineY: number;
};
