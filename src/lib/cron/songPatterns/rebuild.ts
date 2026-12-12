import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { songPatternsRebuildRepo } from "@/lib/db/domains/songPatterns/rebuild";
import { songPatternTraitsRepo } from "@/lib/db/domains/songPatternTraits";
import { gachiRatio, parseSongChart, rankChartPatterns, type RankedChart } from "@/lib/tickets/songPatterns";

export interface RebuildSongPatternsOptions {
  levels: number[];
  /** 書き込まずに、作れる譜面・作れない譜面だけを数える */
  dryRun?: boolean;
  /** 作れない譜面があっても入れ替える（その譜面はチケットの推薦から外れる） */
  allowSkipped?: boolean;
  /** textage の score/ 以下のパス（例 "11/aa_amuro.html"）の譜面ページを、文字に戻して返す */
  loadPage: (path: string) => Promise<string>;
  onProgress?: (done: number, total: number, title: string) => void;
}

export interface RebuildSongPatternsResult {
  charts: number;
  ranked: number;
  skipped: { songId: number; title: string; difficulty: string; reason: string }[];
  /** songPatterns を新しい表に入れ替えたか。入れ替えなかったときは songPatterns_next が残る */
  swapped: boolean;
}

/**
 * 指定レベルの全譜面について、@bpim/lane-ticket で 5040 通りの並びの点・順位を作り直し、songPatterns を丸ごと入れ替える。
 * 作れない譜面が 1 つでもあれば（allowSkipped なしでは）入れ替えず、songPatterns_next を確認用に残す
 */
export async function rebuildSongPatterns(o: RebuildSongPatternsOptions): Promise<RebuildSongPatternsResult> {
  const songs = await songMasterRepo.listTextageCharts(o.levels);
  if (!o.dryRun) await songPatternsRebuildRepo.createNext();

  const skipped: RebuildSongPatternsResult["skipped"] = [];
  let ranked = 0;
  for (const [i, s] of songs.entries()) {
    let result: RankedChart;
    try {
      result = rankChartPatterns(await o.loadPage(s.textage.split("?")[0]!), s);
    } catch (e) {
      result = { ok: false, reason: e instanceof Error ? e.message : String(e) };
    }
    if (result.ok) {
      if (!o.dryRun) {
        await songPatternsRebuildRepo.insertNext(result.rows, result.focus);
        await songPatternTraitsRepo.upsert(s.songId, result.gachiRatio);
      }
      ranked++;
    } else {
      skipped.push({ songId: s.songId, title: s.title, difficulty: s.difficulty, reason: result.reason });
    }
    o.onProgress?.(i + 1, songs.length, `${s.title} [${s.difficulty}]`);
  }

  let swapped = false;
  if (!o.dryRun && (skipped.length === 0 || o.allowSkipped)) {
    const { songs: inNext, rows } = await songPatternsRebuildRepo.countNext();
    if (inNext !== ranked || rows !== ranked * 5040) {
      throw new Error(`songPatterns_next has ${inNext} charts / ${rows} rows, expected ${ranked} / ${ranked * 5040}`);
    }
    await songPatternsRebuildRepo.swapNext();
    swapped = true;
  }
  return { charts: songs.length, ranked, skipped, swapped };
}

/** songPatternTraits だけを書き直す（5040 通りの順位は作らない）。読めない譜面の数を返す */
export async function rebuildSongPatternTraits(o: Pick<RebuildSongPatternsOptions, "levels" | "loadPage" | "onProgress">): Promise<{ charts: number; skipped: number }> {
  const songs = await songMasterRepo.listTextageCharts(o.levels);
  let skipped = 0;
  for (const [i, s] of songs.entries()) {
    try {
      const parsed = parseSongChart(await o.loadPage(s.textage.split("?")[0]!), s);
      if (parsed.ok) await songPatternTraitsRepo.upsert(s.songId, gachiRatio(parsed.chart));
      else skipped++;
    } catch {
      skipped++;
    }
    o.onProgress?.(i + 1, songs.length, `${s.title} [${s.difficulty}]`);
  }
  return { charts: songs.length, skipped };
}
