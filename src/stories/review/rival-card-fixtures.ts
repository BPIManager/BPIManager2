import type { RivalSummaryResult } from "@/types/social/rival";
import type { RecommendedUser } from "@/types/users/list";
import { radar, rivalRadar } from "./dashboard-chart-fixtures";

const player = { userId: "rival", userName: "DJ RIVAL", profileImage: null, iidxId: "12345678", arenaClass: "A2", totalBpi: 51.37, role: null };
export const rival: RivalSummaryResult = {
  ...player, radar: rivalRadar, viewerRadar: radar, lastUpdated: new Date("2026-12-12T10:00:00+09:00"),
  stats: { win: 124, lose: 103, draw: 12, totalCount: 239 },
};
export const candidate: RecommendedUser & { profileText: string } = {
  ...player, radar: Object.fromEntries(Object.entries(rivalRadar).map(([key, value]) => [key.toUpperCase(), value])),
  updatedAt: "2026-12-12T10:00:00+09:00", profileText: "☆12を中心にプレーしています。皿曲を練習中です。",
};
