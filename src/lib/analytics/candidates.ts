import type { PatternLuck } from "@/lib/tickets/patternLuck";
import type { SongWithScore } from "@/types/songs/score";
import type { TargetScore } from "@/utils/analytics/targetScores";
import { compareWith, type ComparedScore, type ComparedSong } from "./rankSongs";

/**
 * 候補の性格。win=全員に勝っている、swingy=全員に勝っているが配置の当たり外れが大きい、
 * unknown=スコアがある相手には全員勝っていて、残りの相手のスコアがない、partial=一部の相手にだけ勝っている
 */
export type CandidateRole = "win" | "swingy" | "unknown" | "partial";

export interface PossibleSong {
  song: ComparedSong["song"];
  /** 比較相手の指定順。スコアがない相手は null */
  vs: (ComparedScore | null)[];
  base: Exclude<CandidateRole, "swingy">;
}

export interface SongTraits {
  luck: PatternLuck | null;
  /** 譜面の主な要素。似た曲に偏らせないために使う */
  mainElement: string | null;
}

/** レベルと役割ごとに、性格を調べる曲数の上限 */
const POOL: Record<PossibleSong["base"], number> = { win: 20, unknown: 6, partial: 6 };
const PICKS: Record<CandidateRole, number> = { win: 4, swingy: 2, unknown: 2, partial: 2 };

/** 勝てる見込みのある曲を、役割ごとに見込みの大きい順で返す。差を出せない相手がいる曲は除く */
export function findPossibleSongs(songs: SongWithScore[], targets: ReadonlyMap<number, TargetScore>[], metric: "bpi" | "ex"): PossibleSong[] {
  const scored = songs.flatMap((song) => {
    const vs = targets.map((t) => compareWith(song, t.get(song.songId)));
    const known = vs.filter((v) => v !== null);
    const diffs = known.map((v) => (metric === "bpi" ? v.bpiDiff : v.exDiff));
    if (diffs.length === 0 || diffs.some((d) => d === null)) return [];
    const wins = known.filter((v) => v.exDiff > 0).length;
    if (wins === 0) return [];
    const base = wins < known.length ? "partial" : known.length < vs.length ? "unknown" : "win";
    return [{ song: song as PossibleSong["song"], vs, base, wins, worst: Math.min(...(diffs as number[])) } as const];
  });
  scored.sort((a, b) => b.wins - a.wins || b.worst - a.worst || a.song.songId - b.song.songId);
  return (["win", "unknown", "partial"] as const).flatMap((base) =>
    scored
      .filter((s) => s.base === base)
      .slice(0, POOL[base])
      .map(({ song, vs }) => ({ song, vs, base })),
  );
}

/** 順番を保ったまま、まだ出ていない要素の曲を先に取り、足りなければ残りで埋める */
function pickVaried<T extends { traits: SongTraits }>(rows: T[], count: number, used: Set<string>): T[] {
  const fresh: T[] = [];
  for (const row of rows) {
    const { mainElement } = row.traits;
    if (fresh.length >= count) break;
    if (mainElement === null || used.has(mainElement)) continue;
    used.add(mainElement);
    fresh.push(row);
  }
  const rest = rows.filter((r) => !fresh.includes(r)).slice(0, count - fresh.length);
  return rows.filter((r) => fresh.includes(r) || rest.includes(r));
}

/** 役割と譜面の要素が偏らないように、候補を選ぶ */
export function pickCandidates(possible: PossibleSong[], traitsOf: (song: SongWithScore) => SongTraits) {
  const rows = possible.map((p) => {
    const traits = traitsOf(p.song);
    const role: CandidateRole = p.base === "win" && traits.luck?.level === "swingy" ? "swingy" : p.base;
    return { ...p, role, traits };
  });
  const used = new Set<string>();
  return (["win", "swingy", "unknown", "partial"] as const).flatMap((role) => pickVaried(rows.filter((r) => r.role === role), PICKS[role], used));
}
