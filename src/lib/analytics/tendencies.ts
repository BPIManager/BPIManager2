import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import { compareBpi } from "@/lib/elementTendency/compare";
import { buildElementSongs } from "@/lib/elementTendency/elements";
import type { ElementProfiles } from "@/lib/songElements/profiles";
import type { TendencyVerdict } from "@/types/stats/elementTendency";
import type { SongWithScore } from "@/types/songs/score";

interface Tendency {
  verdict: TendencyVerdict | null;
  bpiGap: number | null;
}

export interface ElementMatchup {
  element: ElementId;
  name: string;
  mine: Tendency;
  /** 比較相手の指定順。本人のスコアがない相手は null */
  vs: (Tendency | null)[];
  /** 自分の bpiGap が、いちばんその要素を得意とする相手をどれだけ上回るか。比べられる相手がいなければ null */
  edge: number | null;
}

type Bpis = ReadonlyMap<number, number>;

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * 1 つのレベルの、譜面の要素ごとの得意・苦手。自分と全員の相手を、同じ基準で測る。自分に有利な順
 * @param songs 曲の一覧（要素の曲を選ぶのに使う）
 * @param players 先頭が自分、残りが比較相手の単曲 BPI。本人のスコアがない相手は null
 * @param offsets 曲ごとの単曲 BPI の出やすさ
 */
export function compareTendencies(songs: SongWithScore[], players: [Bpis, ...(Bpis | null)[]], profiles: ElementProfiles, offsets: Bpis, level: number): ElementMatchup[] {
  const elementSongs = buildElementSongs(songs, profiles, level);
  const ofLevel = songs.filter((s) => s.difficultyLevel === level);
  const measure = (bpis: Bpis) => {
    const adjusted = new Map(
      ofLevel.flatMap(({ songId }) => {
        const bpi = bpis.get(songId);
        return bpi === undefined ? [] : [[songId, bpi - (offsets.get(songId) ?? 0)] as const];
      }),
    );
    const all = [...adjusted.values()];
    return (element: ElementId): Tendency => {
      const own = elementSongs.get(element)!.flatMap(({ songId, weight }) => (adjusted.has(songId) ? [{ bpi: adjusted.get(songId)!, weight }] : []));
      const { verdict, bpiGap } = compareBpi(own, all);
      return { verdict, bpiGap: bpiGap === null ? null : round1(bpiGap) };
    };
  };
  const [mine, ...others] = players.map((p) => p && measure(p));
  return SONG_ELEMENTS.map((element) => {
    const own = mine!(element);
    const vs = others.map((of) => of?.(element) ?? null);
    const gaps = vs.flatMap((v) => (v === null || v.verdict === null || v.bpiGap === null ? [] : [v.bpiGap]));
    const edge = own.bpiGap === null || gaps.length === 0 ? null : round1(own.bpiGap - Math.max(...gaps));
    return { element, name: ELEMENT_LABELS[element], mine: own, vs, edge };
  })
    .filter((e) => e.mine.verdict !== null)
    .sort((a, b) => (b.edge ?? b.mine.bpiGap!) - (a.edge ?? a.mine.bpiGap!));
}
