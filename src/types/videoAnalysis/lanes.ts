/** 流れる速さが変わらない区間（HI-SPEED を曲の途中で変えると、区間が分かれる） */
export type SpeedSpan = {
  /** 区間の始まり（映像の時刻 ms）。最初の区間は、これより前も含む */
  fromMs: number;
  /** 流れる速さ（1080p の px / 譜面の位置 1）。BPM が変わっても、位置あたりでは変わらない */
  pxPerPos: number;
};

/** レーンの配置の特定結果 */
export type LaneMapping = {
  /** 画面の鍵盤 1〜7 に来る、譜面のレーン（perm[0] が画面の 1 番）。曲を通して同じ配置のとき */
  perm: number[];
  /** 譜面のノーツのうち、perm どおりに画面に現れた割合 */
  match: number;
  /** 配置が曲の途中で変わる（S-RANDOM など）とき、ノーツごとの画面のレーン（通し番号 - 1 で引く。不明は null） */
  noteLanes: (number | null)[] | null;
  /** ノーツが判定ラインに届く譜面の位置は、ノーツの位置からこれだけ前（表示の遅れなど。ほぼ 0） */
  judgeLead: number;
  /** 流れる速さ。時刻の昇順で、1 つ以上ある */
  speeds: SpeedSpan[];
  /** 判定ラインの高さ（基準の座標） */
  judgeLineY: number;
  /** 上の帯・下の帯がノーツを捉えたときの、ノーツの下端の高さ（基準の座標） */
  bandY: { a: number; b: number };
};
