import { latestVersion } from "@/constants/iidx/iidxVersions";
import { BpiCalculator } from "@/lib/bpi";
import { statsLatestScoresRepo } from "@/lib/db/aggregates/stats/latestScores";
import { songBpiOffsetsRepo } from "@/lib/db/domains/songBpiOffsets";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { usersRepo } from "@/lib/db/domains/users";
import { SongBpiOffsetTally } from "@/lib/elementTendency/offsets";
import { previousVersionOf } from "@/lib/elementTendency/versions";

/** 一度に読むユーザー数。メモリに持つスコアの行数を抑える */
const USER_PAGE_SIZE = 200;

/**
 * 曲ごとの単曲 BPI の出やすさを、全ユーザーの今作と前作のスコアから集計して保存する。
 * 曲ごとの値は作品が変わってもほぼ同じなので、人の少ない新作の始めも前作のスコアで安定する。
 */
export async function updateSongBpiOffsets(): Promise<void> {
  const [users, master] = await Promise.all([usersRepo.getAllUserIds(), songMasterRepo.getSongMasterWithDef()]);
  const songs = new Map(master.map((s) => [s.songId, s]));
  const tally = new SongBpiOffsetTally();

  for (const version of [latestVersion, previousVersionOf(latestVersion)]) {
    if (!version) continue;
    for (let i = 0; i < users.length; i += USER_PAGE_SIZE) {
      const userIds = users.slice(i, i + USER_PAGE_SIZE).map((u) => u.userId);
      const bpis = new Map<string, Map<number, number>>();
      for (const { userId, songId, exScore } of await statsLatestScoresRepo.getLatestScoresWithMusicDataForAllUsers(version, userIds)) {
        const song = songs.get(songId);
        const bpi = song && exScore ? BpiCalculator.calc(exScore, song) : null;
        if (!song || bpi === null) continue;
        const key = `${userId}:${song.difficultyLevel}`;
        const own = bpis.get(key) ?? new Map<number, number>();
        bpis.set(key, own.set(songId, bpi));
      }
      for (const own of bpis.values()) tally.add(own);
    }
  }

  const rows = tally.results();
  await songBpiOffsetsRepo.bulkUpsert(rows.map(({ songId, bpiOffset, players }) => ({ songId, bpiOffset: bpiOffset.toFixed(2), players })));
  console.log(`[SongBpiOffsets] updated ${rows.length} songs`);
}
