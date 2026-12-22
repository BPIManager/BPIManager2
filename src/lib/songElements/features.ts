import { CHART_FEATURES } from "@bpim/chart-detect";
import { cachedLoad } from "@/lib/cache/cachedLoad";
import { allSongsRepo } from "@/lib/db/domains/allSongs";
import { chartFeaturesRepo } from "@/lib/db/domains/chartFeatures";
import { chartKey } from "./profiles";

/** 曲名と難易度から、その譜面の量（CHART_FEATURES の順）を引く */
export type ChartFeatureRows = Map<string, number[]>;

const cache = cachedLoad<ChartFeatureRows>(async () => {
  const [songs, rows] = await Promise.all([allSongsRepo.getAllLevelMaster(), chartFeaturesRepo.getAll()]);
  const bySongId = new Map(rows.map((r) => [r.songId, CHART_FEATURES.map((f) => r[f])]));
  return new Map(
    songs.flatMap((s) => {
      const values = bySongId.get(s.songId);
      return values ? [[chartKey(s), values] as const] : [];
    }),
  );
}, 10 * 60 * 1000);

/** 解析済みの全譜面の、スコアの予想に使う量。変わるのは解析し直したときだけなのでプロセス内に持つ */
export const getChartFeatureRows = cache.get;
