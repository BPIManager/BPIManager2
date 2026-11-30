import type { Difficulty } from "@/types/videoAnalysis/domain";

/** 難易度の並び（易しい順） */
export const DIFFICULTIES: Difficulty[] = ["BEGINNER", "NORMAL", "HYPER", "ANOTHER", "LEGGENDARIA"];

/** SPB・SPN … の頭文字 */
export const DIFFICULTY_INITIAL: Record<Difficulty, string> = { BEGINNER: "B", NORMAL: "N", HYPER: "H", ANOTHER: "A", LEGGENDARIA: "L" };

/** 難易度の色（札・ボタン） */
export const DIFFICULTY_TONE: Record<Difficulty, string> = {
  BEGINNER: "border-green-400/30 bg-green-400/15 text-green-300",
  NORMAL: "border-blue-400/30 bg-blue-400/15 text-blue-300",
  HYPER: "border-yellow-400/30 bg-yellow-400/15 text-yellow-300",
  ANOTHER: "border-red-400/30 bg-red-400/15 text-red-300",
  LEGGENDARIA: "border-purple-400/30 bg-purple-400/15 text-purple-300",
};
