import { AAA_RATIO, MAX_MINUS_RATIO } from "@/constants/iidx/rankBorders";
import { BpiCalculator } from "@/lib/bpi";
import type { IBpiBasicSongData } from "@/types/songs/bpi";
import type { SongWithScore } from "@/types/songs/score";

/** 比較相手の1譜面分のスコア。比較ページと MCP の両方で使う */
export interface TargetScore {
  exScore: number;
  bpi: number | null;
}

export interface ArenaAverageRow {
  title: string;
  difficulty: string;
  notes: number;
  maxScore: number;
  averages: Record<
    string,
    { avgExScore: number; rate: number; count: number; avgBpi?: number }
  >;
}

const SCORE_RATE: Record<"aaa" | "max-", number> = {
  aaa: AAA_RATIO,
  "max-": MAX_MINUS_RATIO,
};

export function toBpiParams(s: SongWithScore): IBpiBasicSongData {
  return {
    notes: s.notes,
    kaidenAvg: s.kaidenAvg,
    wrScore: s.wrScore,
    coef: s.coef,
    // V2のBPI計算は譜面ごとのALSパラメータ(mu/sigma)が無いとnullを返す
    mu: s.mu,
    sigma: s.sigma,
    residualVar: s.residualVar,
  };
}

/**
 * アリーナランクの平均を songId に対応づける。集計は曲名しか持たないため、
 * 同名の別曲（リメイク等）が songs に混在する譜面は、取り違えを避けて対象から外す。
 */
export function arenaTargetScores(
  songs: SongWithScore[],
  rows: ArenaAverageRow[],
  rank: string,
): Map<number, TargetScore> {
  const keyOf = (s: { title: string; difficulty: string }) =>
    `${s.title}__${s.difficulty}`;
  const averages = new Map(rows.map((r) => [keyOf(r), r.averages[rank]]));

  const songIds = new Map<string, Set<number>>();
  for (const s of songs)
    songIds.set(keyOf(s), (songIds.get(keyOf(s)) ?? new Set()).add(s.songId));

  const result = new Map<number, TargetScore>();
  for (const [key, ids] of songIds) {
    const avg = averages.get(key);
    if (!avg || ids.size > 1) continue;
    for (const id of ids)
      result.set(id, {
        exScore: Math.round(avg.avgExScore),
        bpi: avg.avgBpi ?? null,
      });
  }
  return result;
}

/** AAA・MAX-・全国トップの、その譜面でのスコア */
export function fixedTargetScore(
  kind: "aaa" | "max-" | "wr",
  song: SongWithScore,
): TargetScore | null {
  const maxScore = song.notes * 2;
  const exScore =
    kind === "wr"
      ? (song.wrScore ?? null)
      : maxScore > 0
        ? Math.ceil(maxScore * SCORE_RATE[kind])
        : null;
  if (exScore === null) return null;
  const params = toBpiParams(song);
  const bpi =
    params.kaidenAvg && params.wrScore
      ? (BpiCalculator.calc(exScore, params) ?? null)
      : null;
  return { exScore, bpi };
}
