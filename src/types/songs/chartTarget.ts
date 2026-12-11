import type { ElementId } from "@bpim/chart-detect";

/** ドロワーで開く譜面 */
export interface ChartTarget {
  /** songs の songId。楽曲ページのない譜面（☆10）は null */
  songId: number | null;
  title: string;
  difficulty: string;
  textage: string;
  /** 選んでおく要素と、見せる小節 */
  element?: ElementId;
  measure?: number;
}
