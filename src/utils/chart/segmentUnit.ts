/** 1 本の棒に入れる目盛りの上限。これより多いと切れ目が細かくなり数えられない */
const MAX_SEGMENTS = 12;

/** 棒 1 目盛りが表す数量を、きりのよい数（1・2・5・10・20・50…）から選ぶ */
export function segmentUnit(max: number): number {
  for (let base = 1; ; base *= 10) {
    const unit = [1, 2, 5]
      .map((n) => n * base)
      .find((n) => max / n <= MAX_SEGMENTS);
    if (unit !== undefined) return unit;
  }
}
