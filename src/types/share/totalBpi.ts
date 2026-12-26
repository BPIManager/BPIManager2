import type { ThemeId } from "@/types/ui/theme";

/** 画像に載せる曲を選ぶ期間。前との差も、この期間の前と比べる */
export type TopPeriod = "version" | "month" | "week";

export interface TotalBpiShareSong {
  /** 難易度つきの曲名（例: `冥[A]`） */
  title: string;
  bpi: number;
}

/** 画像に描く 1 レベル分 */
export interface TotalBpiSharePanel {
  /** 面の色。ダッシュボードの総合BPIの面と同じ割り当て */
  tone: "complement" | "base";
  label: string;
  /** 記録が無ければ null */
  bpi: number | null;
  trail: { time: number; bpi: number }[];
  stats: { label: string; value: string }[];
  songs: TotalBpiShareSong[];
}

export interface TotalBpiShareInput {
  theme: ThemeId;
  date: string;
  /** null なら名前を出さない */
  userName: string | null;
  songsLabel: string;
  emptyLabel: string;
  /** 左から順 */
  panels: TotalBpiSharePanel[];
}
