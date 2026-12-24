import { BpiV1, BpiV2, V2_DEFAULTS, type ChartV2, type PlayedScoreV2, type PlayerBpiV2 } from "@bpim/bpicalc";
import type {
  IBpiBasicSongData,
  IBpiScoreObservation,
} from "@/types/songs/bpi";
import {
  NEW_BPI_Z0,
  NEW_BPI_Z100,
  NEW_BPI_Z_REF,
  NEW_BPI_RESIDUAL_RMSE,
  NEW_BPI_Z100_IQR,
  NEW_BPI_COEF_MEDIAN,
  NEW_BPI_RANK_CURVE,
  NEW_BPI_ARENA_POPULATION_SIZE,
} from "@/constants/iidx/newBpi/modelConstants";

type WeightedSong = IBpiBasicSongData & { songId: number; weight?: number };

/**
 * BPI（Beat Power Indicator）計算の静的クラス。実体は @bpim/bpicalc の BpiV2（分布ベース）。
 * 単曲BPI・逆算・総合BPI（シフト法）・推定順位を提供する。
 */
export class BpiCalculator {
  private static readonly v1 = new BpiV1();

  private static readonly v2 = new BpiV2({
    z0: NEW_BPI_Z0,
    zRef: NEW_BPI_Z_REF,
    z100Median: NEW_BPI_Z100,
    z100Iqr: NEW_BPI_Z100_IQR,
    residualRmse: NEW_BPI_RESIDUAL_RMSE,
    coefMedian: NEW_BPI_COEF_MEDIAN,
    rankCurve: NEW_BPI_RANK_CURVE,
    arenaPopulationSize: NEW_BPI_ARENA_POPULATION_SIZE,
  });

  private static toChart(song: IBpiBasicSongData): ChartV2 {
    return {
      notes: song.notes,
      kaidenAvg: song.kaidenAvg,
      wrScore: song.wrScore,
      coef: song.coef ?? null,
      mu: song.mu ?? null,
      sigma: song.sigma ?? null,
      residualVar: song.residualVar ?? null,
    };
  }

  /**
   * 単曲 BPI を計算する。
   *
   * @param s - プレイヤーの EX スコア
   * @param song - 楽曲データ（ノーツ数・皆伝平均・WR スコア・補正係数・mu/sigma/residualVar）
   * @returns BPI 値。`mu`/`sigma` が無い（ALS対象外・未計算）曲は `null`
   */
  public static calc(s: number, song: IBpiBasicSongData): number | null {
    return this.v2.chart(this.toChart(song)).bpi(s);
  }

  /**
   * 旧モデル（V1: 皆伝平均と WR の 2 アンカー）の単曲 BPI。比較用で、アプリの表示には {@link calc} を使う。
   *
   * @returns BPI 値。皆伝平均か WR が無い曲は `null`
   */
  public static calcV1(s: number, song: IBpiBasicSongData): number | null {
    const { notes, kaidenAvg, wrScore, coef } = song;
    if (!kaidenAvg || !wrScore) return null;
    return this.v1.chart({ notes, kaidenAvg, wrScore, coef: coef ?? null }).bpi(s);
  }

  /**
   * 目標 BPI を達成するために必要な EX スコアを逆算する。
   *
   * @param targetBpi - 目標とする BPI 値
   * @param song - 楽曲データ
   * @param ceiled - `true`(デフォルト)なら切り上げ、`false`なら小数のまま返す
   * @returns 目標 BPI を達成するための EX スコア（0 〜 最大スコア）。`mu`/`sigma` が無ければ `null`
   */
  public static calcFromBPI(
    targetBpi: number,
    song: IBpiBasicSongData,
    ceiled: boolean = true,
  ): number | null {
    return this.v2.chart(this.toChart(song)).scoreFor(targetBpi, ceiled);
  }

  /**
   * 単曲BPIから推定順位を引く（表示用）。
   */
  public static estimateRankFromBpi(bpi: number): number {
    return this.v2.rankFromSingle(bpi);
  }

  /**
   * 楽曲の mu/sigma・BPI0/100 アンカー・補正指数 gamma・カーブ指数 coef・実効指数 k を式表示（FormulaCard 等）用に取得する。
   * mu/sigma が無い曲は null。
   */
  public static getSongParams(song: IBpiBasicSongData): {
    mu: number;
    sigma: number;
    z0: number;
    z100: number;
    gamma: number;
    coef: number;
    k: number;
  } | null {
    return this.v2.chart(this.toChart(song)).params;
  }

  /**
   * プレイヤーの潜在スキル a（ベイズ縮小推定後、z尺度）を取得する。未プレイ曲の予測BPIはこの値から逆算される
   *
   * @param observations - そのユーザーが実際にプレイしたスコア
   * @param allSongs - mu/sigma込みの曲データ（`calculateTotalBPI`と同様songId突き合わせに使う）
   */
  public static estimateLatentSkill(
    observations: IBpiScoreObservation[],
    allSongs: (IBpiBasicSongData & { songId: number })[],
  ): number | null {
    return this.v2.player(this.toPlayed(observations, allSongs)).latentSkill;
  }

  /**
   * 総合 BPI をシフト法で計算する。プレイ済み曲は単曲 BPI をそのまま使い、未プレイ曲のみ潜在スキル（observations から推定）で予測値を埋める。
   *
   * @param observations - そのユーザーが実際にプレイしたスコア
   * @param allSongs - 集計対象の全楽曲（songId 必須。未プレイ曲の判定・予測に使う）
   * @returns 総合 BPI 値。有効な観測が1件も無ければ床（-15）
   */
  public static calculateTotalBPI(
    observations: IBpiScoreObservation[],
    allSongs: (IBpiBasicSongData & { songId: number })[],
  ): number {
    return this.calculateGroupTotals(observations, allSongs, new Map([["all", allSongs]])).get("all")!;
  }

  /**
   * 曲のまとまりごとの総合 BPI をまとめて計算する。潜在スキルは allSongs 全体から 1 回だけ推定し、どのまとまりにも使う。
   *
   * @param allSongs - 潜在スキルの推定に使う楽曲（songId 必須）
   * @param groups - まとまりの名前 → 集計対象の楽曲。weight を付けると、その重みで平均する
   */
  public static calculateGroupTotals<K>(
    observations: IBpiScoreObservation[],
    allSongs: (IBpiBasicSongData & { songId: number })[],
    groups: Map<K, (IBpiBasicSongData & { songId: number; weight?: number })[]>,
  ): Map<K, number> {
    const player = this.v2.player(this.toPlayed(observations, allSongs));
    const exScoreBySongId = new Map(
      observations.map((o) => [o.songId, o.exScore]),
    );
    return new Map(
      [...groups].map(([key, songs]) => {
        if (songs.some((s) => s.weight !== undefined)) return [key, this.weightedTotal(player, songs, exScoreBySongId)];
        const total = player.totalBpi(
          songs.map((song) => ({
            chart: this.toChart(song),
            exScore: exScoreBySongId.get(song.songId),
          })),
          songs.length,
        );
        return [key, typeof total === "number" && Number.isFinite(total) ? total : -15];
      }),
    );
  }

  /**
   * 曲ごとの、重みを付けた総合 BPI への貢献。全曲（未プレイ曲の予測分を含む）の合計は、総合 BPI から床（-15）を引いた値になる。
   *
   * @param allSongs - 潜在スキルの推定に使う楽曲
   * @param songs - 集計対象の楽曲
   * @returns songId → 貢献（value）と、重みの合計に占める割合（ratio、0〜1）
   */
  public static calculateContributions(
    observations: IBpiScoreObservation[],
    allSongs: (IBpiBasicSongData & { songId: number })[],
    songs: WeightedSong[],
  ): Map<number, { value: number; ratio: number }> {
    const player = this.v2.player(this.toPlayed(observations, allSongs));
    const { terms, power, weights } = this.weightedTerms(player, songs, new Map(observations.map((o) => [o.songId, o.exScore])));
    const sum = terms.reduce((acc, t) => acc + t.term, 0);
    const total = (sum / weights) ** (1 / power);
    return new Map(terms.map(({ songId, weight, term }) => [songId, { value: sum > 0 ? (term / sum) * total : 0, ratio: weight / weights }]));
  }

  /** シフト法で平均する前の、曲ごとの値。べき指数は、重みのないときと同じく曲数で決める */
  private static weightedTerms(player: PlayerBpiV2, songs: WeightedSong[], exScoreBySongId: Map<number, number>) {
    const { bpiFloor: floor, totalBpiShift: shift } = V2_DEFAULTS;
    const k = Math.log(songs.length) / Math.log((100 + shift) / (50 + shift));
    // 1 曲だけだと指数が 0 になるので、そのまま平均する
    const power = k > 0 ? k : 1;
    const terms = songs.map((song) => {
      const exScore = exScoreBySongId.get(song.songId);
      const bpi = (exScore === undefined ? player.predictUnplayed(this.toChart(song)) : this.calc(exScore, song)) ?? floor;
      const weight = song.weight ?? 1;
      return { songId: song.songId, weight, term: weight * (bpi + shift) ** power };
    });
    return { terms, power, weights: terms.reduce((acc, t) => acc + t.weight, 0) };
  }

  /** 曲ごとの重みを付けた総合 BPI */
  private static weightedTotal(player: PlayerBpiV2, songs: WeightedSong[], exScoreBySongId: Map<number, number>): number {
    const { terms, power, weights } = this.weightedTerms(player, songs, exScoreBySongId);
    const total = (terms.reduce((acc, t) => acc + t.term, 0) / weights) ** (1 / power) - V2_DEFAULTS.totalBpiShift;
    return Number.isFinite(total) ? Math.round(total * 100) / 100 : V2_DEFAULTS.bpiFloor;
  }

  /** 潜在スキル推定には mu/sigma が要るため、observations を allSongs の曲データと突き合わせる */
  private static toPlayed(
    observations: IBpiScoreObservation[],
    allSongs: (IBpiBasicSongData & { songId: number })[],
  ): PlayedScoreV2[] {
    const songById = new Map(allSongs.map((s) => [s.songId, s]));
    return observations.map((o) => ({
      chart: this.toChart(
        songById.get(o.songId) ?? {
          notes: o.notes,
          kaidenAvg: null,
          wrScore: null,
        },
      ),
      exScore: o.exScore,
    }));
  }

  /**
   * 総合BPI → 推定順位のパラメトリックな変換に使う基準人数(アリーナA帯人数ベース)
   */
  private static readonly RANK_BASE_TOTAL = 3000;

  /**
   * 総合 BPI から、アリーナ上位母集団内のおおよその順位を推定する（表示用の目安）。
   * 原典と同形のべき乗カーブ（rank = RANK_BASE_TOTAL^((100-totalBpi)/100)）を使う。
   *
   * @param totalBpi - 総合 BPI 値
   * @returns 推定順位（整数）
   */
  public static estimateRank(totalBpi: number): number {
    return Math.ceil(Math.pow(this.RANK_BASE_TOTAL, (100 - totalBpi) / 100));
  }

  /**
   * 総合BPIの表示値に既知の最高値を下回らないラチェットを適用する。書き込み経路（呼び出し元）の責務とする。
   * 未プレイ曲の予測で総合BPIが下がりうるため、記録としての体験を保つよう max を取る。
   *
   * @param previousBest - これまでに記録された最高の総合BPI（記録が無ければ null）
   * @param freshValue - 今回新しく算出した総合BPI
   * @returns 書き込むべき総合BPI（previousBest と freshValue のうち大きい方）
   */
  public static ratchetTotalBpi(
    previousBest: number | null,
    freshValue: number,
  ): number {
    // NaN（sigma=0 等の異常譜面が混ざった場合）を Math.max に通すと NaN が保存されるため、
    // 有限でない新値は採用せず既存の最高値（無ければ -15）を維持する
    if (!Number.isFinite(freshValue)) return previousBest ?? -15;
    return previousBest !== null
      ? Math.max(previousBest, freshValue)
      : freshValue;
  }
}
