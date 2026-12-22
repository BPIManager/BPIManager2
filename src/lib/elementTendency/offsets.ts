/** 本人の平均が安定する、そのレベルの曲の数。少ない人は数えない */
const MIN_SONGS = 100;
/** 人数の少ない曲のずれを 0 に寄せる強さ（この人数分、ずれのない人がいるものとして平均する） */
const SHRINK_PLAYERS = 40;

export interface SongBpiOffset {
  songId: number;
  /** 本人の平均と比べた単曲 BPI の、全員の平均。正なら、だれでも高く出やすい曲 */
  bpiOffset: number;
  players: number;
}

/** 曲ごとの単曲 BPI の出やすさを集計する。人ごとに 1 回ずつ渡せるので、全員のスコアを一度に持たなくてよい */
export class SongBpiOffsetTally {
  private readonly sums = new Map<number, { sum: number; players: number }>();

  /** @param bpis 1 人の、同じレベルの曲の単曲 BPI（songId → BPI） */
  add(bpis: ReadonlyMap<number, number>): void {
    if (bpis.size < MIN_SONGS) return;
    const mean = [...bpis.values()].reduce((sum, v) => sum + v, 0) / bpis.size;
    for (const [songId, bpi] of bpis) {
      const { sum, players } = this.sums.get(songId) ?? { sum: 0, players: 0 };
      this.sums.set(songId, { sum: sum + bpi - mean, players: players + 1 });
    }
  }

  results(): SongBpiOffset[] {
    return [...this.sums].map(([songId, { sum, players }]) => ({ songId, bpiOffset: sum / (players + SHRINK_PLAYERS), players }));
  }
}
