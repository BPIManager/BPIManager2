import { useSyncExternalStore } from "react";
import { getStatsConsent, subscribeStatsConsent, type StatsConsent } from "@/lib/videoAnalysis/share/consent";

/** 動画分析の統計への協力の、この端末での状態（サーバーでの描画では、まだ分からないので null） */
export function useStatsConsent(): StatsConsent {
  return useSyncExternalStore(subscribeStatsConsent, getStatsConsent, () => null);
}
