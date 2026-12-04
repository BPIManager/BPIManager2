import type { Judge, Timing } from "@/types/videoAnalysis/domain";
import { JUDGE_FILL, NOTE_FILL, TIMING_STROKE } from "@/constants/theme/judgeColors";
import { cn } from "@/lib/utils";

/** 譜面のノーツに重ねる印の描き方（譜面と、色分けの見方の見本で同じものを使う） */
export type MarkInput = { judge: Judge; timing: Timing | null; ambiguous: boolean };

/**
 * 塗りの色が判定、枠の色が FAST（水色）・SLOW（橙）。
 * 同時押しで判定表からはどのノーツか決まらないものは、薄い塗りと点線の枠にする
 */
export function markStyle({ judge, timing, ambiguous }: MarkInput) {
  const timed = timing === "fast" || timing === "slow";
  return {
    className: cn(JUDGE_FILL[judge], timing && TIMING_STROKE[timing]),
    fillOpacity: ambiguous ? 0.35 : 0.9,
    strokeWidth: timed ? 2 : timing ? 1 : 0,
    strokeDasharray: ambiguous || timing === "?" ? "2 2" : undefined,
  };
}

/** 譜面のノーツの色（textage と同じ）。皿は赤、白鍵（奇数）は白、黒鍵（偶数）は青 */
export const noteFill = (lane: number) => (lane === 0 ? NOTE_FILL.scratch : lane % 2 ? NOTE_FILL.white : NOTE_FILL.blue);
