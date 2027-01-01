/** 譜面で選んだ要素の色と枠の線種。テーマに依らず暗い譜面の上に描くので、色は固定。色だけに頼らないよう線種も変える */
export const ELEMENT_SLOTS = [
  { stroke: "stroke-amber-600", fill: "fill-amber-600", bg: "border-amber-600 bg-amber-600", dash: undefined },
  { stroke: "stroke-emerald-600", fill: "fill-emerald-600", bg: "border-emerald-600 bg-emerald-600", dash: "9 4" },
  { stroke: "stroke-violet-500", fill: "fill-violet-500", bg: "border-violet-500 bg-violet-500", dash: "3 3" },
] as const;

/** 当たり配置の判別箇所（check）と難所（hard）の色。要素の色と区別がつくものにする */
export const MARK_COLORS = {
  check: { stroke: "stroke-yellow-400", fill: "fill-yellow-400", dash: undefined },
  hard: { stroke: "stroke-pink-500", fill: "fill-pink-500", dash: "6 3" },
} as const;
