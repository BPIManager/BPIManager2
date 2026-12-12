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
  /** 鍵盤を入れ替えて見せる 1P の並び（songPatterns.pattern）。2P では左右逆の配置番号で見せる */
  pattern?: string;
  /** サイドによらずこの配置番号で見せる（ランダムレーンチケットの番号）。pattern より優先する */
  ticket?: string;
}
