import { CHART_FEATURES, type ElementId } from "@bpim/chart-detect";
import { SONG_ELEMENTS, SONG_TAB_LEVELS, TENDENCY_LEVEL } from "@/constants/iidx/songElements";
import { BpiCalculator } from "@/lib/bpi";
import { statsLatestScoresRepo } from "@/lib/db/aggregates/stats/latestScores";
import { songBpiOffsetsRepo } from "@/lib/db/domains/songBpiOffsets";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { songSearchRepo } from "@/lib/db/domains/songs/search";
import { userElementsRepo } from "@/lib/db/domains/userElements";
import { getChartFeatureRows, type ChartFeatureRows } from "@/lib/songElements/features";
import { chartKey, getElementProfiles, type ElementProfiles, type ElementValue } from "@/lib/songElements/profiles";
import type { IIDXVersion } from "@/types/iidx/version";
import type { ElementTendency, ElementTendencyResponse, PredictedScoreResponse, TendencySong } from "@/types/stats/elementTendency";
import type { PredictedScore } from "@/types/songs/tendency";
import { compareBpi } from "./compare";
import { buildElementSongs, calculateElementBpis, calculateElementContributions, type Weighted } from "./elements";
import { fitSkill, predictScore, standardize, type SkillObservation, type SkillSong } from "./skill";
import { previousVersionOf } from "./versions";

/** 予想を出すのに必要なスコアの数 */
export const MIN_OBSERVATIONS = 20;
/** 前作のスコアの重み */
const PREVIOUS_WEIGHT = 0.5;

type Song = Awaited<ReturnType<typeof songSearchRepo.getSongList>>[number];
type Score = Awaited<ReturnType<typeof statsLatestScoresRepo.getLatestScoresWithMusicData>>[number];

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

const NO_FEATURES = CHART_FEATURES.map(() => null);

/** 予想に使う、曲の難しさと、要素・譜面の量ごとの実力 */
function buildModel(songs: Song[], profiles: ElementProfiles, features: ChartFeatureRows, observations: SkillObservation[]) {
  const skillSongs = new Map(songs.flatMap((s) => toSkillSong(s).map((k) => [k.songId, k] as const)));
  const rated = songs.filter((s) => skillSongs.has(s.songId));
  const rows = standardize(
    new Map(
      rated.map((s) => {
        const values = profiles.get(chartKey(s));
        return [s.songId, [skillSongs.get(s.songId)!.mu, ...SONG_ELEMENTS.map((e) => Math.sqrt(values?.[e]?.share ?? 0)), ...(features.get(chartKey(s)) ?? NO_FEATURES)]];
      }),
    ),
  );
  const usable = observations.filter((o) => skillSongs.has(o.songId));
  return { skillSongs, features: rows, model: usable.length < MIN_OBSERVATIONS ? null : fitSkill(usable, skillSongs, rows) };
}

type Model = ReturnType<typeof buildModel>;

function predict(song: Song, { skillSongs, features, model }: Model): PredictedScore | null {
  const s = skillSongs.get(song.songId);
  const x = features.get(song.songId);
  if (!s || !x || !model) return null;
  const { exScore, low, high, top } = predictScore(model, s, x);
  const rounded = Math.round(exScore);
  return { exScore: rounded, low: Math.round(low), high: Math.round(high), top: Math.round(top), bpi: BpiCalculator.calc(rounded, song) };
}

const toTendencySong = (song: Song, score: Score | undefined, { strength, share }: ElementValue, predicted: PredictedScore | null): Omit<TendencySong, "contribution" | "weight"> => ({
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
  const [allSongs, profiles, features, scores, previous] = await Promise.all([
    songSearchRepo.getSongList(version),
    getElementProfiles(),
    getChartFeatureRows(),
    statsLatestScoresRepo.getLatestScoresWithMusicData(userId, version, [level]),
    previousVersion ? statsLatestScoresRepo.getLatestScoresWithMusicData(userId, previousVersion, [level]) : Promise.resolve([]),
  ]);
  const songs = allSongs.filter((s) => s.difficultyLevel === level);
  return { songs, profiles, scores, model: buildModel(songs, profiles, features, mergeObservations(scores, previous)) };
}

/** 1 曲の予想スコア。同じレベルのスコアから計算する */
export async function getPredictedScore(userId: string, version: IIDXVersion, songId: number): Promise<PredictedScoreResponse> {
  const level = (await songMasterRepo.getTitleDifficultyLevel(songId))?.difficultyLevel;
  if (!level || !SONG_TAB_LEVELS.includes(level)) return { predicted: null, needsMoreScores: false };
  const { songs, model } = await loadSkillData(userId, version, level);
  const song = songs.find((s) => s.songId === songId);
  return { predicted: song ? predict(song, model) : null, needsMoreScores: model.model === null };
}

const toObservations = (scores: Score[]) => scores.map((s) => ({ songId: s.songId, notes: s.notes, exScore: s.exScore }));

/** 1 つの要素の総合 BPI。☆12 のスコアがなければ null */
export async function getElementBpi(userId: string, version: IIDXVersion, element: ElementId): Promise<number | null> {
  const [scores, master, profiles] = await Promise.all([
    statsLatestScoresRepo.getLatestScoresWithMusicData(userId, version, [TENDENCY_LEVEL]),
    songMasterRepo.getSongMasterWithDef(),
    getElementProfiles(),
  ]);
  return scores.length === 0 ? null : (calculateElementBpis(toObservations(scores), master, buildElementSongs(master, profiles)).get(element) ?? null);
}

/**
 * ユーザーの、要素ごとの総合 BPI・順位・得意苦手。順位は ☆12 のときだけ付く。
 * @param element 指定すると、その要素の曲と予想スコアも返す
 * @param level 対象のレベル（☆11 か ☆12）
 */
export async function getElementTendency(userId: string, version: IIDXVersion, element?: ElementId, level: number = TENDENCY_LEVEL): Promise<ElementTendencyResponse> {
  const [{ songs, profiles, scores, model }, master, offsets] = await Promise.all([loadSkillData(userId, version, level), songMasterRepo.getSongMasterWithDef(), songBpiOffsetsRepo.getAll()]);
  // 総合 BPI は、順位を付ける相手（毎時の集計）と同じ曲の集まりで計算する
  const masterSongs = buildElementSongs(master, profiles, level);
  const observations = toObservations(scores);
  const bpis = calculateElementBpis(observations, master, masterSongs, level);
  const ranks = level === TENDENCY_LEVEL ? await userElementsRepo.countAbove(version, userId, bpis) : new Map<string, { above: number; others: number }>();
  const elementSongs = buildElementSongs(songs, profiles, level);
  const scoreById = new Map(scores.map((s) => [s.songId, s]));
  // だれでも BPI が高く出やすい曲の多い要素が得意に偏らないよう、曲ごとの出やすさを引いておく
  const bpiById = new Map(
    songs.flatMap((s) => {
      const exScore = scoreById.get(s.songId)?.exScore;
      const bpi = exScore ? BpiCalculator.calc(exScore, s) : null;
      return bpi === null ? [] : [[s.songId, bpi - (offsets.get(s.songId) ?? 0)] as const];
    }),
  );
  const all = [...bpiById.values()];

  const elements: ElementTendency[] = SONG_ELEMENTS.map((e) => {
    const list = elementSongs.get(e) ?? [];
    const r = ranks.get(e);
    return {
      element: e,
      songCount: list.length,
      playedCount: list.filter((s) => scoreById.has(s.songId)).length,
      totalBpi: bpis.get(e) ?? -15,
      rank: r && scores.length > 0 ? r.above + 1 : null,
      total: r ? r.others + 1 : 0,
      ...compareBpi(
        list.flatMap(({ songId, weight }) => {
          const bpi = bpiById.get(songId);
          return bpi === undefined ? [] : [{ bpi, weight }];
        }),
        all,
      ),
    };
  });

  const contributions = element && calculateElementContributions(observations, master, masterSongs.get(element) ?? [], level);
  const toSong = (s: Weighted<Song>, e: ElementId): TendencySong => {
    const { value, ratio } = contributions?.get(s.songId) ?? { value: 0, ratio: 0 };
    return { ...toTendencySong(s, scoreById.get(s.songId), profiles.get(chartKey(s))![e]!, predict(s, model)), weight: s.weight, contribution: { value: scoreById.has(s.songId) ? value : null, ratio } };
  };

  return {
    version,
    elements,
    ...(element && { songs: (elementSongs.get(element) ?? []).map((s) => toSong(s, element)) }),
  };
}
