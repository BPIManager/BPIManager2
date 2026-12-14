/** 難易度別背景カラークラス定数 */
export const DIFF_COLORS: Record<string, string> = {
  ANOTHER: "bg-red-900",
  LEGGENDARIA: "bg-purple-900",
  HYPER: "bg-yellow-700",
};

export const DIFFICULTY_BADGE_COLORS: Readonly<Record<string, string>> = {
  ...DIFF_COLORS,
  BEGINNER: "bg-green-800",
  NORMAL: "bg-blue-800",
};
