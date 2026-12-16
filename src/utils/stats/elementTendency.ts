import type { ElementId } from "@bpim/chart-detect";
import type { SongWithScore } from "@/types/songs/score";
import type { PredictedScore, SongTendency } from "@/types/songs/tendency";
import type { ElementTendency, TendencySong } from "@/types/stats/elementTendency";

export const tendencyHref = (userId: string, version: string, element?: ElementId) => `/users/${userId}/tendency/${version}${element ? `/${element}` : ""}`;

/** ライバルと比べる傾向のページ */
export const rivalTendencyHref = (rivalUserId: string, version: string, element?: ElementId) => `/rivals/${rivalUserId}/tendency/${version}${element ? `/${element}` : ""}`;

/** 傾向のページの行き先。一覧（element なし）と個別の傾向を、表示している場所に合わせて作る */
export type TendencyHrefOf = (version: string, element?: ElementId) => string;

/** 差を符号付きで表す。EXスコアと同じくカンマ区切りにしない */
export const formatGap = (gap: number): string => (gap > 0 ? `+${gap}` : String(gap));

/** BPI の差を符号付きで表す */
export const formatBpiGap = (gap: number): string => `${gap > 0 ? "+" : ""}${gap.toFixed(2)}`;

/** 差が大きい（得意な）順。比べられないものは最後 */
export const sortTendencies = (elements: ElementTendency[]): ElementTendency[] => [...elements].sort((a, b) => (b.bpiGap ?? -Infinity) - (a.bpiGap ?? -Infinity));

export type ContributionSortKey = "title" | "bpi" | "value" | "ratio";
export interface ContributionSort {
  key: ContributionSortKey;
  isDesc: boolean;
}

type ContributionRow = Pick<TendencySong, "title" | "bpi" | "contribution">;

/** 列で並べ替える。未プレーの曲は、BPI と貢献では向きによらず最後に、比重の大きい順で並べる */
export function sortContributions<T extends ContributionRow>(songs: T[], { key, isDesc }: ContributionSort): T[] {
  const sign = isDesc ? -1 : 1;
  const byRatio = (a: T, b: T) => b.contribution.ratio - a.contribution.ratio;
  if (key === "title") return [...songs].sort((a, b) => sign * a.title.localeCompare(b.title, "ja"));
  const valueOf = (s: T) => (key === "ratio" ? s.contribution.ratio : s.contribution.value === null ? null : key === "bpi" ? (s.bpi ?? null) : s.contribution.value);
  return [...songs].sort((a, b) => {
    const [x, y] = [valueOf(a), valueOf(b)];
    if (x === null || y === null) return x === y ? byRatio(a, b) : x === null ? 1 : -1;
    return sign * (x - y) || byRatio(a, b);
  });
}

/** 同じ列なら向きを変え、ちがう列なら曲名は昇順、数値は大きい順から始める */
export const nextContributionSort = (sort: ContributionSort, key: ContributionSortKey): ContributionSort => ({ key, isDesc: sort.key === key ? !sort.isDesc : key !== "title" });

/** 予想スコアまでの伸びしろ。未プレーか、予想がなければ null */
export const gainOf = (exScore: number | null, predicted: PredictedScore | null | undefined): number | null => (exScore === null || !predicted ? null : predicted.exScore - exScore);

/** 楽曲一覧の行に出す値（songId → 値） */
export function toSongTendencies(songs: TendencySong[], label: string): Map<number, SongTendency> {
  const max = Math.max(...songs.map((s) => s.weight));
  return new Map(songs.map(({ songId, weight, predicted }) => [songId, { label, ratio: max > 0 ? weight / max : 0, predicted }]));
}

/** 一覧に含まれる曲だけを残し、要素の強さと予想スコアを `tendency` に持たせる */
export const pickTendencySongs = (songs: SongWithScore[], tendencies: Map<number, SongTendency>): SongWithScore[] =>
  songs.flatMap((song) => {
    const tendency = tendencies.get(song.songId);
    return tendency ? [{ ...song, tendency }] : [];
  });
