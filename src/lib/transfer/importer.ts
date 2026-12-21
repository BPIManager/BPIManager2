import type { IIDXVersion } from "@/types/iidx/version";
import { BpiCalculator } from "../bpi";
import dayjs from "../dayjs";
import { importFromBPIM } from "../db/orchestrators/bpiImport";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { allSongsRepo } from "@/lib/db/domains/allSongs";
import type { NewAllScores } from "@/types/db";
import { SongLookup } from "./songLookup";
import { v4 as uuidv4 } from "uuid";

import type { IBpiScoreObservation } from "@/types/songs/bpi";
import type {
  BpimScoreData,
  BpimScoreHistoryItem,
  BpimScoreMeta,
} from "@/types/transfer";

interface ScoreUpdate {
  userId: string;
  songId: number;
  definitionId: number;
  exScore: number;
  bpi: number | null;
  clearState: string;
  missCount: number | null;
  version: string;
  batchId: string;
  lastPlayed: Date;
}

interface StatusLog {
  userId: string;
  totalBpi: number;
  version: string;
  batchId: string;
  createdAt: Date;
}

/**
 * BPIManager（旧アプリ）のデータを BPIManager2 の DB へ移行するサービスクラス。
 */
export class BpiImportService {
  /**
   * BPIManager のクリア状態数値を BPIManager2 の文字列形式に変換する。
   *
   * @param state - BPIManager のクリア状態（0〜7 の数値または文字列）
   * @returns クリア状態文字列（例: `"CLEAR"`, `"HARD CLEAR"` など）
   */
  mapClearState = (state: number | string | undefined): string => {
    if (state === undefined) return "NO PLAY";
    const s = Number(state);
    switch (s) {
      case 0:
        return "FAILED";
      case 1:
        return "ASSIST CLEAR";
      case 2:
        return "EASY CLEAR";
      case 3:
        return "CLEAR";
      case 4:
        return "HARD CLEAR";
      case 5:
        return "EX HARD CLEAR";
      case 6:
        return "FULLCOMBO CLEAR";
      case 7:
      default:
        return "NO PLAY";
    }
  };

  /**
   * 複数バージョンの BPIManager スコアを BPIManager2 の DB へインポートする。日付ごとの最新スコアでバッチを生成し、トランザクションで一括保存する。
   * 既存データは全て削除してから再インポートする。
   *
   * @param userId - インポート先のユーザー ID
   * @param payloads - バージョンと BPIManager スコアデータのペア配列
   * @returns インポートされたスコアの総件数
   */
  async saveMultipleFirestoreData(
    userId: string,
    payloads: { version: string; data: BpimScoreData }[],
  ) {
    const songMaster = await songMasterRepo.getSongMasterWithDef();
    const lookup = new SongLookup(songMaster);

    const allScoreUpdates: ScoreUpdate[] = [];
    const allLevelScoreUpdates: NewAllScores[] = [];
    const allStatusLogs: StatusLog[] = [];

    const songById = new Map(songMaster.map((s) => [s.songId, s]));

    // スコアはバージョンごとにリセットされるため、バージョンごとに独立して処理する。
    // 同じバージョンが複数渡されても、1 つのバージョンとして日付ごとにまとめる。
    const payloadsByVersion = new Map<string, BpimScoreData[]>();
    for (const { version, data } of payloads) {
      payloadsByVersion.set(version, [...(payloadsByVersion.get(version) ?? []), data]);
    }

    for (const version of Array.from(payloadsByVersion.keys()).sort()) {
      // 総合BPIの母数は、そのバージョンで有効だった譜面に限る
      const level12Master = (
        await songMasterRepo.getSongMasterWithDef(undefined, version as IIDXVersion)
      ).filter((s) => s.difficultyLevel === 12);
      const dailyGroups = new Map<
        string,
        Map<string, { item: BpimScoreHistoryItem; meta: BpimScoreMeta | null }>
      >();

      for (const data of payloadsByVersion.get(version)!) {
        const scoresHistory: BpimScoreHistoryItem[] = data.scoresHistory || [];
        const scores: Record<string, BpimScoreMeta> = data.scores || {};

        const scoreMetaMap = new Map<string, BpimScoreMeta>();
        Object.values(scores).forEach((s) => {
          const key = `${s.title}_${s.difficulty.toLowerCase()}`;
          scoreMetaMap.set(key, s);
        });

        for (const item of scoresHistory) {
          const d = dayjs.tz(item.updatedAt);
          if (!d.isValid()) continue;
          // 日付の区切りはホストのタイムゾーンによらず JST にそろえる
          const dateKey = d.format("YYYY-MM-DD");

          const songKey = `${item.title}_${item.difficulty.toLowerCase()}`;

          if (!dailyGroups.has(dateKey)) {
            dailyGroups.set(dateKey, new Map());
          }

          const dayMap = dailyGroups.get(dateKey)!;
          const existing = dayMap.get(songKey);

          if (
            !existing ||
            new Date(item.updatedAt) > new Date(existing.item.updatedAt)
          ) {
            dayMap.set(songKey, { item, meta: scoreMetaMap.get(songKey) || null });
          }
        }
      }

      const allLevelLookup = new Map(
        (await allSongsRepo.getAllLevelMaster(undefined, version)).map((s) => [
          `${s.title}_${s.difficulty.toLowerCase()}`,
          s,
        ]),
      );
      // 総合BPIの観測値とラチェットの基準は、このバージョンの中だけで持つ
      const currentProfileExScores = new Map<number, number>();
      let latestBpi = -15;

      for (const date of Array.from(dailyGroups.keys()).sort()) {
        const batchId = uuidv4();
        const entries = Array.from(dailyGroups.get(date)!.values());

        for (const { item, meta } of entries) {
          const songDef = lookup.find(item.title, item.difficulty);
          if (!songDef) continue;

          // mu/sigma未計算（ALS対象外）の曲はbpiがnullになるが、スコア自体の
          // 記録は落とさない（bulk.tsの取り込みと同じ扱い）
          const bpi = BpiCalculator.calc(item.exScore, songDef);
          const clearState = this.mapClearState(meta?.clearState);
          const missCount =
            meta?.missCount == null || isNaN(Number(meta.missCount))
              ? null
              : Number(meta.missCount);
          const lastPlayed = dayjs.tz(item.updatedAt).toDate();
          allScoreUpdates.push({
            userId,
            songId: songDef.songId,
            definitionId: songDef.defId,
            exScore: item.exScore,
            bpi,
            clearState,
            missCount,
            version,
            batchId,
            lastPlayed,
          });

          // 全難易度履歴（CSV 取り込みと同じ二重書き込み）。同じ譜面が allSongs にもあれば書く
          const allSong = allLevelLookup.get(
            `${item.title}_${item.difficulty.toLowerCase()}`,
          );
          if (allSong) {
            allLevelScoreUpdates.push({
              userId,
              songId: allSong.songId,
              definitionId: null,
              exScore: item.exScore,
              bpi,
              clearState,
              missCount,
              lastPlayed,
              version,
              batchId,
            } as NewAllScores);
          }

          if (songDef.difficultyLevel === 12) {
            currentProfileExScores.set(songDef.songId, item.exScore);
          }
        }

        const observations: IBpiScoreObservation[] = Array.from(
          currentProfileExScores.entries(),
        ).map(([songId, exScore]) => ({
          songId,
          notes: songById.get(songId)?.notes ?? 0,
          exScore,
        }));
        const freshTotalBpi = BpiCalculator.calculateTotalBPI(
          observations,
          level12Master,
        );
        // 総合BPIは既知の最高値を下回らないようラチェットする。日付昇順の一括再構築のため、DB の前回値ではなくこのループ内の running max を基準にする。
        const totalBpi = BpiCalculator.ratchetTotalBpi(latestBpi, freshTotalBpi);

        latestBpi = totalBpi;

        allStatusLogs.push({
          userId,
          totalBpi,
          version,
          batchId,
          createdAt: dayjs.tz(`${date} 23:59:59`).toDate(),
        });
      }
    }

    await importFromBPIM({
      userId,
      scoreUpdates: allScoreUpdates,
      allScoreUpdates: allLevelScoreUpdates,
      statusLogs: allStatusLogs,
    });

    return { totalProcessed: allScoreUpdates.length };
  }
}
