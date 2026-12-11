import type { ElementId } from "@bpim/chart-detect";
import { SONG_ELEMENTS, SONG_TAB_LEVELS, TENDENCY_LEVEL } from "@/constants/iidx/songElements";
import { BpiCalculator } from "@/lib/bpi";
import { statsLatestScoresRepo } from "@/lib/db/aggregates/stats/latestScores";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { songSearchRepo } from "@/lib/db/domains/songs/search";
import { userElementsRepo } from "@/lib/db/domains/userElements";
import { chartKey, getElementProfiles, type ElementProfiles, type ElementValue } from "@/lib/songElements/profiles";
import type { IIDXVersion } from "@/types/iidx/version";
import type { ElementTendency, ElementTendencyResponse, PredictedScoreResponse, TendencySong, TendencyVerdict } from "@/types/stats/elementTendency";
import type { PredictedScore } from "@/types/songs/tendency";
import { TOTAL_KEY, buildElementSongs, calculateElementBpis, type ElementKey } from "./elements";
import { fitSkill, predictScore, residualOf, standardize, type SkillModel, type SkillObservation, type SkillSong } from "./skill";

/** 予想を出すのに必要なスコアの数 */
export const MIN_OBSERVATIONS = 20;
/** 得意・苦手を判定するのに必要な、その要素の曲の数 */
const MIN_VERDICT_SONGS = 5;
/** 差がばらつき（標準誤差）の何倍を超えたら得意・苦手とするか */
const VERDICT_Z = 2;
/** 得意・苦手とする差の下限（曲ごとのばらつきに対する割合）。曲が多いと、ごく小さい差でも標準誤差を超えるため */
const VERDICT_MIN_EFFECT = 0.25;
/** 1 曲だけ極端に低いスコアに引きずられないよう、曲ごとの差をこの倍率で頭打ちにする */
const MAX_RESIDUAL = 3;
/** 前作のスコアの重み */
const PREVIOUS_WEIGHT = 0.5;

type Song = Awaited<ReturnType<typeof songSearchRepo.getSongList>>[number];
type Score = Awaited<ReturnType<typeof statsLatestScoresRepo.getLatestScoresWithMusicData>>[number];

const previousVersionOf = (version: IIDXVersion): IIDXVersion | null => {
  const n = Number(version);
  return Number.isInteger(n) && n > 26 ? (String(n - 1) as IIDXVersion) : null;
};

/** 今作と前作のうち、曲ごとに高いほうのスコアを使う（前作のものは重みを下げる） */
export function mergeObservations(current: { songId: number; exScore: number }[], previous: { songId: number; exScore: number }[]): SkillObservation[] {
  const merged = new Map<number, SkillObservation>(previous.map((s) => [s.songId, { songId: s.songId, exScore: s.exScore, weight: PREVIOUS_WEIGHT }]));
  for (const { songId, exScore } of current) {
    const before = merged.get(songId);
    if (!before || before.exScore <= exScore) merged.set(songId, { songId, exScore, weight: 1 });
  }
  return [...merged.values()].filter((o) => o.exScore > 0);
}

const toSkillSong = (s: Song): SkillSong[] => (s.mu === null || !s.sigma || !s.notes ? [] : [{ songId: s.songId, notes: s.notes, mu: s.mu, sigma: s.sigma, residualVar: s.residualVar }]);

/** 実力の推定に使う道具一式。difficulty は曲の難しさだけ、full は要素も使う */
function buildModels(songs: Song[], profiles: ElementProfiles, observations: SkillObservation[], taggedIds: Set<number>) {
  const skillSongs = new Map(songs.flatMap((s) => toSkillSong(s).map((k) => [k.songId, k] as const)));
  const rated = songs.filter((s) => skillSongs.has(s.songId));
  const difficulty = standardize(new Map(rated.map((s) => [s.songId, [skillSongs.get(s.songId)!.mu]])));
  const full = standardize(
    new Map(
      rated.map((s) => {
        const values = profiles.get(chartKey(s));
        return [s.songId, [skillSongs.get(s.songId)!.mu, ...SONG_ELEMENTS.map((e) => Math.sqrt(values?.[e]?.share ?? 0))]];
      }),
    ),
  );
  const usable = observations.filter((o) => skillSongs.has(o.songId));
  const fit = (o: SkillObservation[], f: typeof full) => (usable.length < MIN_OBSERVATIONS ? null : fitSkill(o, skillSongs, f));
  return {
    skillSongs,
    // 要素のない曲との差ではなく要素どうしの差を見るため、どれかの要素に入る曲だけを基準にする
    difficulty: { features: difficulty, model: fit(usable.filter((o) => taggedIds.has(o.songId)), difficulty) },
    full: { features: full, model: fit(usable, full) },
    usableCount: usable.length,
  };
}

type Models = ReturnType<typeof buildModels>;

/** その要素の曲で、実力から見込まれるスコアとどれだけ違うか */
function compareToSkill(songs: Song[], observations: Map<number, SkillObservation>, { skillSongs, difficulty }: Models): { scoreGap: number | null; verdict: TendencyVerdict | null } {
  const { model, features } = difficulty;
  if (!model) return { scoreGap: null, verdict: null };
  const played = songs.flatMap((s) => {
    const song = skillSongs.get(s.songId);
    const o = observations.get(s.songId);
    const x = features.get(s.songId);
    if (!song || !o || !x) return [];
    const z = residualOf(model, song, x, o.exScore);
    return [{ song, x, z: Math.min(Math.max(z, -MAX_RESIDUAL), MAX_RESIDUAL) }];
  });
  if (played.length === 0) return { scoreGap: null, verdict: null };
  const average = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
  const effect = average(played.map((p) => p.z));
  const scoreGap = Math.round(average(played.map(({ song, x }) => predictScore(model, song, x, effect).exScore - predictScore(model, song, x).exScore)));
  if (played.length < MIN_VERDICT_SONGS) return { scoreGap, verdict: null };
  const clear = Math.abs(effect) >= VERDICT_MIN_EFFECT && Math.abs(effect) * Math.sqrt(played.length) >= VERDICT_Z;
  return { scoreGap, verdict: !clear ? "even" : effect > 0 ? "strong" : "weak" };
}

function predict(song: Song, { skillSongs, full }: Models): PredictedScore | null {
  const s = skillSongs.get(song.songId);
  const x = full.features.get(song.songId);
  if (!s || !x || !full.model) return null;
  const { exScore, low, high } = predictScore(full.model as SkillModel, s, x);
  const rounded = Math.round(exScore);
  return { exScore: rounded, low: Math.round(low), high: Math.round(high), bpi: BpiCalculator.calc(rounded, song) };
}

const toTendencySong = (song: Song, score: Score | undefined, { strength, share }: ElementValue, predicted: PredictedScore | null): TendencySong => ({
  ...song,
  releasedVersion: score?.releasedVersion ?? null,
  logId: score?.logId ?? null,
  exScore: score?.exScore ?? null,
  bpi: score?.bpi === null || score?.bpi === undefined ? null : Number(score.bpi),
  clearState: score?.clearState ?? null,
  missCount: score?.missCount ?? null,
  scoreAt: score?.lastPlayed ?? null,
  strength,
  share,
  predicted,
});

/** 実力の推定に使う、ユーザーのスコアとそのレベルの曲 */
async function loadSkillData(userId: string, version: IIDXVersion, level: number = TENDENCY_LEVEL) {
  const previousVersion = previousVersionOf(version);
  const [allSongs, profiles, scores, previous] = await Promise.all([
    songSearchRepo.getSongList(version),
    getElementProfiles(),
    statsLatestScoresRepo.getLatestScoresWithMusicData(userId, version, [level]),
    previousVersion ? statsLatestScoresRepo.getLatestScoresWithMusicData(userId, previousVersion, [level]) : Promise.resolve([]),
  ]);
  const songs = allSongs.filter((s) => s.difficultyLevel === level);
  const elementSongs = buildElementSongs(songs, profiles, level);
  const merged = mergeObservations(scores, previous);
  const taggedIds = new Set([...elementSongs.values()].flatMap((list) => list.map((s) => s.songId)));
  return { songs, profiles, scores, merged, elementSongs, models: buildModels(songs, profiles, merged, taggedIds) };
}

/** 1 曲の予想スコア。同じレベルのスコアから計算する */
export async function getPredictedScore(userId: string, version: IIDXVersion, songId: number): Promise<PredictedScoreResponse> {
  const level = (await songMasterRepo.getTitleDifficultyLevel(songId))?.difficultyLevel;
  if (!level || !SONG_TAB_LEVELS.includes(level)) return { predicted: null, needsMoreScores: false };
  const { songs, models } = await loadSkillData(userId, version, level);
  const song = songs.find((s) => s.songId === songId);
  return { predicted: song ? predict(song, models) : null, needsMoreScores: models.full.model === null };
}

/**
 * ユーザーの、要素ごとの総合 BPI・順位・得意苦手。☆12 だけを対象にする。
 * @param element 指定すると、その要素の曲と予想スコアも返す
 */
export async function getElementTendency(userId: string, version: IIDXVersion, element?: ElementId): Promise<ElementTendencyResponse> {
  const [{ profiles, scores, merged, elementSongs, models }, master] = await Promise.all([loadSkillData(userId, version), songMasterRepo.getSongMasterWithDef()]);
  // 順位を付ける相手（毎時の集計）と同じ曲の集まりで計算する
  const bpis = calculateElementBpis(
    scores.map((s) => ({ songId: s.songId, notes: s.notes, exScore: s.exScore })),
    master,
    buildElementSongs(master, profiles),
  );
  const ranks = await userElementsRepo.countAbove(version, userId, bpis);
  const rankOf = (key: ElementKey) => {
    const r = ranks.get(key);
    return { rank: r && scores.length > 0 ? r.above + 1 : null, total: r ? r.others + 1 : 0 };
  };

  const byId = new Map(merged.map((o) => [o.songId, o]));
  const scoreById = new Map(scores.map((s) => [s.songId, s]));

  const elements: ElementTendency[] = SONG_ELEMENTS.map((e) => {
    const list = elementSongs.get(e) ?? [];
    return {
      element: e,
      songCount: list.length,
      playedCount: list.filter((s) => scoreById.has(s.songId)).length,
      totalBpi: bpis.get(e) ?? -15,
      ...rankOf(e),
      ...compareToSkill(list, byId, models),
    };
  });

  return {
    version,
    overall: { totalBpi: bpis.get(TOTAL_KEY) ?? -15, ...rankOf(TOTAL_KEY) },
    observations: models.usableCount,
    usesPreviousVersion: merged.some((o) => o.weight < 1),
    elements,
    ...(element && { songs: (elementSongs.get(element) ?? []).map((s) => toTendencySong(s, scoreById.get(s.songId), profiles.get(chartKey(s))![element]!, predict(s, models))) }),
  };
}
