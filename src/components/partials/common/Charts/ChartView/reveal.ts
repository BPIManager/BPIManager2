import type { ChartFocus } from ".";

/** 譜面のノーツ・小節が見える位置まで動かす */
export function revealInChart(kind: ChartFocus["kind"], id: number): void {
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(`${kind}-${id}`)?.scrollIntoView({
    behavior: smooth ? "smooth" : "auto",
    block: "center",
    inline: "center",
  });
}
