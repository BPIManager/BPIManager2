import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { songBpiOffsetsRepo } from "@/lib/db/domains/songBpiOffsets";
import { chartKey, getElementProfiles, toSongElements } from "@/lib/songElements/profiles";
import { getPatternLuck } from "@/lib/tickets/patternLuck";
import type { SongWithScore } from "@/types/songs/score";
import { topElements } from "@/utils/songs/chartElements";
import { findPossibleSongs, pickCandidates } from "./candidates";
import type { ResolvedTarget } from "./resolveTarget";
import { compareTendencies } from "./tendencies";

type Target = Extract<ResolvedTarget, { ok: true }>;

const bpisOf = (rows: Iterable<readonly [number, number | null | undefined]>) =>
  new Map([...rows].flatMap(([songId, bpi]) => (bpi === null || bpi === undefined ? [] : [[songId, bpi] as const])));

/**
 * レベルごとの、性格の違う候補と、自分・相手の得意な傾向。配置や要素のデータを読めないときは、その分だけを省く
 * @param mySongs 自分の全スコア（傾向の判定に使う）
 * @param songs 候補にしてよい曲
 */
export async function analyzeMatchup(mySongs: SongWithScore[], songs: SongWithScore[], targets: Target[], levels: number[], metric: "bpi" | "ex") {
  const scores = targets.map((t) => t.scores);
  const possible = levels.map((level) => ({ level, rows: findPossibleSongs(songs.filter((s) => s.difficultyLevel === level), scores, metric) }));
  const [luck, profiles, offsets] = await Promise.all([
    getPatternLuck(possible.flatMap((p) => p.rows.map((r) => r.song.songId))).catch(() => null),
    getElementProfiles().catch(() => null),
    songBpiOffsetsRepo.getAll().catch(() => null),
  ]);

  const mine = bpisOf(mySongs.filter((s) => s.exScore).map((s) => [s.songId, s.bpi]));
  // 平均や AAA などには、得意・苦手がない
  const others = targets.map((t) => (t.pageTarget.kind === "rival" ? bpisOf([...t.scores].filter(([, s]) => s.exScore).map(([id, s]) => [id, s.bpi])) : null));
  const tendencies = levels.map((level) => ({
    level,
    elements: profiles && offsets ? compareTendencies(mySongs, [mine, ...others], profiles, offsets, level) : [],
  }));

  const elementsOf = (song: SongWithScore) => topElements(toSongElements(profiles?.get(chartKey(song))));
  const candidates = possible.flatMap(({ rows }, i) => {
    const verdicts = new Map(tendencies[i]!.elements.map((e) => [e.element, e.mine.verdict]));
    return pickCandidates(rows, (song) => ({ luck: luck?.get(song.songId) ?? null, mainElement: elementsOf(song)[0]?.element ?? null })).map(
      ({ song, vs, role, traits }) => ({
        song,
        vs,
        role,
        luck: traits.luck,
        elements: elementsOf(song).map(({ element }) => ({ name: ELEMENT_LABELS[element], mine: verdicts.get(element) ?? null })),
      }),
    );
  });
  return { candidates, tendencies: tendencies.map((t) => ({ level: t.level, elements: t.elements.map(({ element: _id, ...e }) => e) })) };
}
