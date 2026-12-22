import { BpiCalculator } from "@/lib/bpi";
import type { IBpiBasicSongData, IBpiScoreObservation } from "@/types/songs/bpi";

type MasterSong = IBpiBasicSongData & {
  songId: number;
  difficultyLevel: number | null;
};

type UserScore = { songId: number | null; notes: number | string; exScore: number | string | null };

/**
 * 渡した楽曲だけを母数にした総合BPI（ラチェット適用前）。潜在スキルもその楽曲のスコアだけから推定する。
 *
 * @param scores - ユーザーの最新スコア（master に無い楽曲は無視される）
 * @param master - 母数にする楽曲
 */
export function computeTotalBpiOf(scores: UserScore[], master: MasterSong[]): number {
  const songIds = new Set(master.map((s) => s.songId));
  const observations: IBpiScoreObservation[] = scores
    .filter((s) => s.songId != null && songIds.has(s.songId) && s.exScore != null)
    .map((s) => ({
      songId: s.songId as number,
      notes: Number(s.notes),
      exScore: Number(s.exScore),
    }));
  return BpiCalculator.calculateTotalBPI(observations, master);
}

/**
 * 総合BPIの標準定義。☆12のスコアから潜在スキルを推定し、☆12全曲を母数に未プレイ曲を予測して集約する（ラチェット適用前）。
 * ☆11は母数のマスタに無く mu/sigma を引けないため、観測に含めても推定には寄与しない。
 *
 * @param scores - ユーザーの最新スコア（☆12以外は無視される）
 * @param songMaster - 楽曲マスタ（レベルを問わず渡してよい。☆12のみを母数にする）
 */
export function computeCanonicalTotalBpi(
  scores: UserScore[],
  songMaster: MasterSong[],
): number {
  return computeTotalBpiOf(scores, songMaster.filter((s) => s.difficultyLevel === 12));
}
